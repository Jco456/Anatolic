import { getExerciseById } from '@/src/data/exercises';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ExperienceLevel } from '@/src/features/profile/types';
import { ExerciseTemplate } from '@/src/data/exercises';
import { getDefaultWeightKg } from '@/src/data/exerciseDefaultWeights';
import {
  getCloudExerciseWeights,
  mergeWeightLogs,
  saveCloudExerciseWeights,
} from '@/src/services/exerciseWeightCloud';

const WEIGHT_LOG_KEY = '@anatolic/exercise_weight_log';
const PROGRESSION_STEP_KG = 2.5;

export type ExerciseWeightLog = Record<string, number>;

async function readLocalLog(): Promise<ExerciseWeightLog> {
  try {
    const raw = await AsyncStorage.getItem(WEIGHT_LOG_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as ExerciseWeightLog;
  } catch {
    return {};
  }
}

async function writeLocalLog(log: ExerciseWeightLog): Promise<void> {
  await AsyncStorage.setItem(WEIGHT_LOG_KEY, JSON.stringify(log));
}

export async function syncExerciseWeightsFromCloud(): Promise<ExerciseWeightLog> {
  const local = await readLocalLog();
  try {
    const cloud = await getCloudExerciseWeights();
    const merged = mergeWeightLogs(cloud, local);
    await writeLocalLog(merged);
    const cloudHasLowerWeights =
      cloud != null &&
      Object.entries(merged).some(([id, weight]) => weight > (cloud[id] ?? 0));
    if (cloudHasLowerWeights || (!cloud && Object.keys(merged).length > 0)) {
      await saveCloudExerciseWeights(merged);
    }
    return merged;
  } catch {
    return local;
  }
}

export async function getExerciseWeightLog(): Promise<ExerciseWeightLog> {
  const local = await readLocalLog();
  try {
    const cloud = await getCloudExerciseWeights();
    if (!cloud) return local;
    return mergeWeightLogs(cloud, local);
  } catch {
    return local;
  }
}

export async function setExerciseWeightInLog(
  exerciseId: string,
  weightKg: number
): Promise<void> {
  const log = await getExerciseWeightLog();
  log[exerciseId] = weightKg;
  await writeLocalLog(log);
  try {
    await saveCloudExerciseWeights(log);
  } catch {
    // Local write succeeds; cloud sync retries on next load
  }
}

export async function resolveExerciseWeightKg(
  template: ExerciseTemplate,
  experienceLevel: ExperienceLevel,
  log?: ExerciseWeightLog
): Promise<number> {
  const weightLog = log ?? (await getExerciseWeightLog());
  const remembered = weightLog[template.id];
  if (remembered != null && remembered >= 0) return remembered;
  return getDefaultWeightKg(template.id, template.equipment, experienceLevel);
}

export function resolveExerciseWeightKgSync(
  template: ExerciseTemplate,
  experienceLevel: ExperienceLevel,
  log: ExerciseWeightLog = {}
): number {
  const remembered = log[template.id];
  if (remembered != null && remembered >= 0) return remembered;
  return getDefaultWeightKg(template.id, template.equipment, experienceLevel);
}

function isLoadTrackedExercise(exerciseId: string): boolean {
  const template = getExerciseById(exerciseId);
  if (!template) return false;
  if (template.hideWeight) return false;
  return template.equipment !== 'bodyweight' && template.equipment !== 'cardio';
}

/**
 * After a finished session: persist weights used today, then set next target (+2.5 kg).
 * Returns updated log entries for exercises in this session.
 */
export async function commitSessionWeightsWithProgression(
  exercises: Array<{ exerciseId: string; weightKg: number }>
): Promise<ExerciseWeightLog> {
  const log = await getExerciseWeightLog();
  const updates: ExerciseWeightLog = {};

  for (const ex of exercises) {
    if (!isLoadTrackedExercise(ex.exerciseId) || ex.weightKg <= 0) continue;

    const usedToday = ex.weightKg;
    const baseline = Math.max(log[ex.exerciseId] ?? 0, usedToday);
    const nextTarget = Math.round((baseline + PROGRESSION_STEP_KG) * 10) / 10;
    log[ex.exerciseId] = nextTarget;
    updates[ex.exerciseId] = nextTarget;
  }

  if (Object.keys(updates).length > 0) {
    await writeLocalLog(log);
    try {
      await saveCloudExerciseWeights(log);
    } catch {
      // Local log preserved; cloud sync retries on next load
    }
  }

  return updates;
}
