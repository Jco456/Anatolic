import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStorageRepositories } from '@/src/storage/asyncStorageRepo';
import { supabase } from '@/src/lib/supabase';
import {
  hasCloudChat,
  hasCloudProfile,
  hasCloudSchedule,
  userProfileToSupabaseRow,
} from '@/src/storage/supabaseRepo';
import { normalizeProfile } from '@/src/features/profile/calculations';
import { UserProfile } from '@/src/features/profile/types';
import { getExerciseWeightLog } from '@/src/services/exerciseWeightLog';
import { saveCloudExerciseWeights } from '@/src/services/exerciseWeightCloud';

const MIGRATION_KEY = '@anatolic/cloud_migration_done';

export async function migrateLocalDataToCloud(userId: string): Promise<void> {
  const done = await AsyncStorage.getItem(MIGRATION_KEY);
  if (done === userId) return;

  const local = createAsyncStorageRepositories();

  const [localProfile, localSchedule, localMessages, cloudHasProfile, cloudHasSchedule, cloudHasChat] =
    await Promise.all([
      local.profile.getProfile(),
      local.workouts.getSchedule(),
      local.chat.getMessages(),
      hasCloudProfile(),
      hasCloudSchedule(),
      hasCloudChat(),
    ]);

  if (!cloudHasProfile && localProfile) {
    const normalized = normalizeProfile(localProfile);
    const merged: UserProfile = {
      ...normalized,
      id: userId,
      updatedAt: new Date().toISOString(),
    };
    await supabase.from('profiles').upsert(userProfileToSupabaseRow(merged));
  }

  if (!cloudHasSchedule && localSchedule.days.some((d) => d.exercises.length > 0)) {
    await supabase.from('weekly_schedules').upsert(
      {
        user_id: userId,
        days: localSchedule.days,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
  }

  if (!cloudHasChat && localMessages.length > 0) {
    const rows = localMessages.map((m) => ({
      user_id: userId,
      role: m.role,
      content: m.content,
      created_at: m.timestamp,
    }));
    await supabase.from('chat_messages').insert(rows);
  }

  try {
    const weights = await getExerciseWeightLog();
    if (Object.keys(weights).length > 0) {
      await saveCloudExerciseWeights(weights);
    }
  } catch {
    // Weight sync is best-effort during migration
  }

  await AsyncStorage.setItem(MIGRATION_KEY, userId);
}

export async function resetMigrationFlag(): Promise<void> {
  await AsyncStorage.removeItem(MIGRATION_KEY);
}
