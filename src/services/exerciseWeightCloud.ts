import { supabase } from '@/src/lib/supabase';
import type { ExerciseWeightLog } from './exerciseWeightLog';

export async function getCloudExerciseWeights(): Promise<ExerciseWeightLog | null> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('exercise_weights')
    .eq('id', auth.user.id)
    .maybeSingle();

  if (error || !data?.exercise_weights) return null;
  return data.exercise_weights as ExerciseWeightLog;
}

export async function saveCloudExerciseWeights(weights: ExerciseWeightLog): Promise<void> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;

  const { error } = await supabase
    .from('profiles')
    .update({ exercise_weights: weights, updated_at: new Date().toISOString() })
    .eq('id', auth.user.id);

  if (error) throw error;
}

/** Merge logs by exercise id — keeps the higher logged weight (preserves PRs across devices). */
export function mergeWeightLogs(
  cloud: ExerciseWeightLog | null,
  local: ExerciseWeightLog
): ExerciseWeightLog {
  if (!cloud) return local;

  const merged: ExerciseWeightLog = { ...cloud };
  for (const [exerciseId, localWeight] of Object.entries(local)) {
    const cloudWeight = merged[exerciseId];
    if (cloudWeight == null || localWeight > cloudWeight) {
      merged[exerciseId] = localWeight;
    }
  }
  return merged;
}
