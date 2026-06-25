import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProfileHistoryEntry } from '@/src/features/profile/bodyMetrics';
import { UserProfile } from '@/src/features/profile/types';

const HISTORY_KEY = '@anatolic/profile_history';

export async function getProfileHistory(): Promise<ProfileHistoryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const entries = JSON.parse(raw) as ProfileHistoryEntry[];
    return entries.sort(
      (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
    );
  } catch {
    return [];
  }
}

export async function appendProfileHistory(
  entry: Omit<ProfileHistoryEntry, 'id' | 'recordedAt'> & { recordedAt?: string }
): Promise<void> {
  const history = await getProfileHistory();
  const next: ProfileHistoryEntry = {
    id: `hist_${Date.now()}`,
    recordedAt: entry.recordedAt ?? new Date().toISOString(),
    weightKg: entry.weightKg,
    heightCm: entry.heightCm,
    bodyFatPercent: entry.bodyFatPercent,
    skeletalMuscleMassKg: entry.skeletalMuscleMassKg,
    source: entry.source,
    note: entry.note,
  };
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify([next, ...history].slice(0, 50)));
}

export async function recordProfileSnapshot(
  profile: UserProfile,
  source: ProfileHistoryEntry['source'],
  note?: string
): Promise<void> {
  const history = await getProfileHistory();
  const last = history[0];
  const weightChanged = !last || last.weightKg !== profile.weightKg;
  const bodyChanged =
    !last ||
    last.bodyFatPercent !== profile.bodyComposition?.bodyFatPercent ||
    last.skeletalMuscleMassKg !== profile.bodyComposition?.skeletalMuscleMassKg;

  if (!weightChanged && !bodyChanged && source !== 'onboarding') return;

  await appendProfileHistory({
    weightKg: profile.weightKg,
    heightCm: profile.heightCm,
    bodyFatPercent: profile.bodyComposition?.bodyFatPercent,
    skeletalMuscleMassKg: profile.bodyComposition?.skeletalMuscleMassKg,
    source,
    note,
  });
}

export {
  getSessionStats,
  recordWorkoutCompletion,
  getCalendarWeekCompletionCount,
  type SessionStats,
} from '@/src/services/workoutCompletions';
