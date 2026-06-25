import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/src/lib/supabase';
import { getCurrentWeekKey } from '@/src/features/workouts/weekRollover';

const SESSION_STATS_KEY = '@anatolic/session_stats';

export interface SessionStats {
  totalCompletedSessions: number;
  lastCompletedAt?: string;
}

export interface WorkoutCompletionRecord {
  dayIndex: number;
  title: string;
  durationMin: number;
  mode: string;
}

async function getLocalSessionStats(): Promise<SessionStats> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_STATS_KEY);
    if (!raw) return { totalCompletedSessions: 0 };
    return JSON.parse(raw) as SessionStats;
  } catch {
    return { totalCompletedSessions: 0 };
  }
}

async function saveLocalSessionStats(stats: SessionStats): Promise<void> {
  await AsyncStorage.setItem(SESSION_STATS_KEY, JSON.stringify(stats));
}

async function getAuthUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export async function getCloudCompletionCount(): Promise<number | null> {
  const userId = await getAuthUserId();
  if (!userId) return null;

  const { count, error } = await supabase
    .from('workout_completions')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);

  if (error) return null;
  return count ?? 0;
}

export async function getCloudCalendarWeekCompletionCount(): Promise<number | null> {
  const userId = await getAuthUserId();
  if (!userId) return null;

  const monday = getCurrentWeekKey();
  const { count, error } = await supabase
    .from('workout_completions')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('completed_at', `${monday}T00:00:00.000Z`);

  if (error) return null;
  return count ?? 0;
}

async function insertCloudCompletion(record: WorkoutCompletionRecord): Promise<void> {
  const userId = await getAuthUserId();
  if (!userId) return;

  const { error } = await supabase.from('workout_completions').insert({
    user_id: userId,
    day_index: record.dayIndex,
    title: record.title,
    duration_min: record.durationMin,
    mode: record.mode,
    completed_at: new Date().toISOString(),
  });

  if (error) throw error;
}

export async function getSessionStats(): Promise<SessionStats> {
  const local = await getLocalSessionStats();

  try {
    const cloudCount = await getCloudCompletionCount();
    if (cloudCount != null) {
      const merged: SessionStats = {
        totalCompletedSessions: Math.max(cloudCount, local.totalCompletedSessions),
        lastCompletedAt: local.lastCompletedAt,
      };
      await saveLocalSessionStats(merged);
      return merged;
    }
  } catch {
    // Offline — use local cache
  }

  return local;
}

export async function recordWorkoutCompletion(
  record: WorkoutCompletionRecord
): Promise<SessionStats> {
  const local = await getLocalSessionStats();
  const nextLocal: SessionStats = {
    totalCompletedSessions: local.totalCompletedSessions + 1,
    lastCompletedAt: new Date().toISOString(),
  };
  await saveLocalSessionStats(nextLocal);

  try {
    await insertCloudCompletion(record);
    const cloudCount = await getCloudCompletionCount();
    if (cloudCount != null) {
      const synced: SessionStats = {
        totalCompletedSessions: cloudCount,
        lastCompletedAt: nextLocal.lastCompletedAt,
      };
      await saveLocalSessionStats(synced);
      return synced;
    }
  } catch {
    // Cloud insert failed — local count still updated
  }

  return nextLocal;
}

export async function getCalendarWeekCompletionCount(): Promise<number> {
  try {
    const cloud = await getCloudCalendarWeekCompletionCount();
    if (cloud != null) return cloud;
  } catch {
    // fall through
  }
  return 0;
}
