import { UserProfile } from '@/src/features/profile/types';
import { isDayRestDay } from '@/src/features/workouts/dayUtils';
import { DayWorkout } from '@/src/features/workouts/types';
import { DailyNutritionLog } from './mealLogTypes';
import { formatRemainingSummary, getRemainingMacros } from './dailyNutrition';

export interface TodayWorkoutContext {
  title: string;
  isRestDay: boolean;
  sessionComplete: boolean;
  exerciseCount: number;
}

export interface DailyNutritionContext {
  dateKey: string;
  mealCount: number;
  totals: DailyNutritionLog['totals'];
  remaining: DailyNutritionLog['totals'];
  mealsSummary: string;
}

export interface CoachContext {
  dateKey: string;
  todayWorkout: TodayWorkoutContext;
  dailyNutrition: DailyNutritionContext;
}

export function buildTodayWorkoutContext(day: DayWorkout | undefined): TodayWorkoutContext {
  const exerciseCount = day?.exercises.length ?? 0;
  return {
    title: day?.title ?? 'Rest Day',
    isRestDay: isDayRestDay(day),
    sessionComplete: Boolean(day?.sessionLocked),
    exerciseCount,
  };
}

export function buildDailyNutritionContext(
  profile: UserProfile | null,
  log: DailyNutritionLog | null
): DailyNutritionContext {
  const dateKey = log?.dateKey ?? new Date().toISOString().slice(0, 10);
  const totals = log?.totals ?? { calories: 0, protein: 0, carbs: 0, fat: 0 };
  const remaining = getRemainingMacros(profile, log);

  const mealsSummary =
    log && log.meals.length > 0
      ? log.meals
          .map((m) => `${m.slot}: ${m.description} (${m.protein}P/${m.carbs}C/${m.fat}F)`)
          .join('; ')
      : 'No meals logged yet today.';

  return {
    dateKey,
    mealCount: log?.meals.length ?? 0,
    totals,
    remaining,
    mealsSummary: `${mealsSummary} Remaining: ${formatRemainingSummary(remaining)}`,
  };
}

export function buildCoachContext(
  profile: UserProfile | null,
  todayWorkout: DayWorkout | undefined,
  dailyLog: DailyNutritionLog | null
): CoachContext {
  const nutrition = buildDailyNutritionContext(profile, dailyLog);
  return {
    dateKey: nutrition.dateKey,
    todayWorkout: buildTodayWorkoutContext(todayWorkout),
    dailyNutrition: nutrition,
  };
}
