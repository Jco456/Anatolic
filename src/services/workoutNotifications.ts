import { Platform } from 'react-native';
import { DayWorkout, WorkoutExercise, WorkoutSession } from '@/src/features/workouts/types';
import { buildNotificationBody } from '@/src/features/workouts/sessionEngine';
import { getNotificationsModule } from '@/src/services/notificationsCompat';

const WORKOUT_NOTIFICATION_ID = 'anatolic-active-workout';

export async function requestNotificationPermissions(): Promise<boolean> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

async function ensureAndroidChannel() {
  const Notifications = getNotificationsModule();
  if (!Notifications || Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync('workout-active', {
    name: 'Active Workout',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
  });
}

export async function updateWorkoutNotification(
  day: DayWorkout,
  exercises: WorkoutExercise[],
  session: WorkoutSession
): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  await ensureAndroidChannel();
  const { title, body } = buildNotificationBody(day, exercises, session);
  await Notifications.scheduleNotificationAsync({
    identifier: WORKOUT_NOTIFICATION_ID,
    content: {
      title,
      body,
      sticky: Platform.OS === 'android',
      priority: Notifications.AndroidNotificationPriority.HIGH,
    },
    trigger: null,
  });
}

export async function cancelWorkoutNotification(): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  await Notifications.dismissNotificationAsync(WORKOUT_NOTIFICATION_ID);
  await Notifications.cancelScheduledNotificationAsync(WORKOUT_NOTIFICATION_ID);
}
