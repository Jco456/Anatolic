import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { UserProfile } from '@/src/features/profile/types';
import { DayWorkout } from '@/src/features/workouts/types';
import { isDayRestDay } from '@/src/features/workouts/dayUtils';
import { DailyNutritionLog } from './mealLogTypes';
import { getRemainingMacros } from './dailyNutrition';
import { getNotificationsModule } from '@/src/services/notificationsCompat';
import { requestNotificationPermissions } from '@/src/services/workoutNotifications';

const PREFS_KEY = '@anatolic/nutrition_notification_prefs';

export interface NutritionNotificationPrefs {
  enabled: boolean;
  mealReminders: boolean;
  breakfastHour: number;
  breakfastMinute: number;
  lunchHour: number;
  lunchMinute: number;
  dinnerHour: number;
  dinnerMinute: number;
  preWorkoutReminder: boolean;
  postWorkoutReminder: boolean;
}

export const DEFAULT_NUTRITION_NOTIFICATION_PREFS: NutritionNotificationPrefs = {
  enabled: true,
  mealReminders: true,
  breakfastHour: 8,
  breakfastMinute: 0,
  lunchHour: 12,
  lunchMinute: 30,
  dinnerHour: 19,
  dinnerMinute: 0,
  preWorkoutReminder: true,
  postWorkoutReminder: true,
};

const MEAL_IDS = {
  morning: 'anatolic-morning-brief',
  breakfast: 'anatolic-meal-breakfast',
  lunch: 'anatolic-meal-lunch',
  dinner: 'anatolic-meal-dinner',
  preWorkout: 'anatolic-pre-workout',
} as const;

export async function getNutritionNotificationPrefs(): Promise<NutritionNotificationPrefs> {
  const raw = await AsyncStorage.getItem(PREFS_KEY);
  if (!raw) return DEFAULT_NUTRITION_NOTIFICATION_PREFS;
  return { ...DEFAULT_NUTRITION_NOTIFICATION_PREFS, ...JSON.parse(raw) };
}

export async function saveNutritionNotificationPrefs(
  prefs: NutritionNotificationPrefs,
  profile?: UserProfile | null,
  todayWorkout?: DayWorkout,
  dailyLog?: DailyNutritionLog | null
): Promise<void> {
  await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  await rescheduleNutritionNotifications(prefs, profile, todayWorkout, dailyLog);
}

function morningMessage(todayWorkout?: DayWorkout): string {
  const isRest = isDayRestDay(todayWorkout);
  if (isRest) {
    return 'Today is a rest day — focus on protein, hydration, and mobility.';
  }
  const title = todayWorkout?.title ?? 'Training day';
  return `${title} — pre-fuel with carbs + protein 60–90 min before training.`;
}

function mealMessage(
  type: 'breakfast' | 'lunch' | 'dinner',
  profile: UserProfile | null,
  dailyLog?: DailyNutritionLog | null
): string {
  const remaining = getRemainingMacros(profile, dailyLog ?? null);
  const proteinLeft = remaining.protein;

  if (type === 'breakfast') {
    const target = Math.round((profile?.macros.protein ?? 60) * 0.25);
    if (dailyLog?.meals.length) {
      return `Breakfast time — ${proteinLeft}g protein left today. Aim for ~${target}g this meal.`;
    }
    return `Breakfast time — aim for ~${target}g protein to start strong.`;
  }
  if (type === 'lunch') {
    const aim = Math.min(Math.round(proteinLeft * 0.4), Math.round((profile?.macros.protein ?? 60) * 0.35));
    if (dailyLog?.meals.length) {
      return `Lunch time — ${proteinLeft}g protein left today. Aim for ~${aim || 30}g this meal.`;
    }
    return 'Midday fuel: balanced carbs and protein to stay on track.';
  }

  const dinnerLogged = dailyLog?.meals.some((m) => m.slot === 'dinner');
  if (dinnerLogged) {
    return `Evening check-in — ${proteinLeft}g protein left. Light snack if you are still short.`;
  }
  if (proteinLeft > 0) {
    return `Dinner time — ${proteinLeft}g protein left. Aim for ~${Math.min(proteinLeft, 40)}g this meal.`;
  }
  return 'Evening meal: lighter carbs if training late, hit remaining macros.';
}

async function scheduleDaily(
  id: string,
  hour: number,
  minute: number,
  title: string,
  body: string
) {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('nutrition', {
      name: 'Nutrition Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  await Notifications.cancelScheduledNotificationAsync(id);
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: Platform.OS === 'android' ? 'nutrition' : undefined,
    },
  });
}

async function cancelMealNotifications() {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  await Notifications.cancelScheduledNotificationAsync(MEAL_IDS.morning);
  await Notifications.cancelScheduledNotificationAsync(MEAL_IDS.breakfast);
  await Notifications.cancelScheduledNotificationAsync(MEAL_IDS.lunch);
  await Notifications.cancelScheduledNotificationAsync(MEAL_IDS.dinner);
  await Notifications.cancelScheduledNotificationAsync(MEAL_IDS.preWorkout);
}

export async function rescheduleNutritionNotifications(
  prefs: NutritionNotificationPrefs,
  profile?: UserProfile | null,
  todayWorkout?: DayWorkout,
  dailyLog?: DailyNutritionLog | null
): Promise<void> {
  await cancelMealNotifications();

  if (!prefs.enabled) return;

  const granted = await requestNotificationPermissions();
  if (!granted) return;

  await scheduleDaily(
    MEAL_IDS.morning,
    7,
    30,
    'Anatolic · Today',
    morningMessage(todayWorkout)
  );

  if (prefs.mealReminders) {
    await scheduleDaily(
      MEAL_IDS.breakfast,
      prefs.breakfastHour,
      prefs.breakfastMinute,
      'Anatolic · Breakfast',
      mealMessage('breakfast', profile ?? null, dailyLog)
    );
    await scheduleDaily(
      MEAL_IDS.lunch,
      prefs.lunchHour,
      prefs.lunchMinute,
      'Anatolic · Lunch',
      mealMessage('lunch', profile ?? null, dailyLog)
    );
    await scheduleDaily(
      MEAL_IDS.dinner,
      prefs.dinnerHour,
      prefs.dinnerMinute,
      'Anatolic · Dinner',
      mealMessage('dinner', profile ?? null, dailyLog)
    );
  }

  if (prefs.preWorkoutReminder && todayWorkout?.exercises.length) {
    const hour = Math.max(6, prefs.lunchHour > 10 ? prefs.lunchHour - 2 : 16);
    await scheduleDaily(
      MEAL_IDS.preWorkout,
      hour,
      30,
      'Anatolic · Pre-workout fuel',
      `Eat a light carb + protein snack 60–90 min before ${todayWorkout.title}.`
    );
  }
}

export async function schedulePostWorkoutReminder(
  profile: UserProfile | null,
  dailyLog?: DailyNutritionLog | null
): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  const prefs = await getNutritionNotificationPrefs();
  if (!prefs.enabled || !prefs.postWorkoutReminder) return;
  const protein = profile?.macros.protein ?? 60;
  const postProtein = Math.round(protein * 0.25);
  const remaining = getRemainingMacros(profile, dailyLog ?? null);
  const remainingLine =
    remaining.protein > 0 ? ` ${remaining.protein}g left for the day.` : '';

  await Notifications.scheduleNotificationAsync({
    identifier: 'anatolic-post-workout-once',
    content: {
      title: 'Anatolic · Recovery window',
      body: `Great session — ~${postProtein}g protein in the next 2h;${remainingLine}`,
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 60 },
  });
}

export async function schedulePreWorkoutForToday(todayWorkout: DayWorkout | undefined): Promise<void> {
  const prefs = await getNutritionNotificationPrefs();
  if (!prefs.enabled || !prefs.preWorkoutReminder || !todayWorkout?.exercises.length) return;

  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  const granted = await requestNotificationPermissions();
  if (!granted) return;

  const now = new Date();
  const trigger = new Date();
  trigger.setHours(Math.max(now.getHours() + 1, 16), 30, 0, 0);
  if (trigger <= now) return;

  await Notifications.cancelScheduledNotificationAsync(MEAL_IDS.preWorkout);
  await Notifications.scheduleNotificationAsync({
    identifier: MEAL_IDS.preWorkout,
    content: {
      title: 'Anatolic · Pre-workout fuel',
      body: `Fuel up before ${todayWorkout.title} — carbs + protein 60–90 min ahead.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: trigger,
      channelId: Platform.OS === 'android' ? 'nutrition' : undefined,
    },
  });
}
