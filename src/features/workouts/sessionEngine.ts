import {
  DayWorkout,
  MuscleGroup,
  WorkoutDuration,
  WorkoutExercise,
  WorkoutMode,
  WorkoutSession,
} from './types';

const REST_STANDARD_SEC = 75;
const REST_BETWEEN_PAIRS_SEC = 30;
const SECONDS_PER_REP = 3;

const ANTAGONIST_PRIORITY: Record<MuscleGroup, MuscleGroup[]> = {
  chest: ['back', 'legs', 'arms'],
  back: ['chest', 'legs', 'arms'],
  shoulders: ['legs', 'back', 'core'],
  arms: ['legs', 'back', 'chest'],
  legs: ['chest', 'back', 'shoulders', 'core'],
  core: ['legs', 'cardio', 'back'],
  cardio: ['core', 'legs'],
};

function partnerScore(a: WorkoutExercise, b: WorkoutExercise): number {
  if (a.muscleGroup === b.muscleGroup) return -1;
  const priorities = ANTAGONIST_PRIORITY[a.muscleGroup] ?? [];
  const idx = priorities.indexOf(b.muscleGroup);
  return idx >= 0 ? priorities.length - idx : 1;
}

/** Pair exercises with different muscle groups; prefer antagonist pairings */
export function buildSupersetPairs(exercises: WorkoutExercise[]): number[][] {
  const unpaired = new Set(exercises.map((_, i) => i));
  const pairs: number[][] = [];

  while (unpaired.size > 0) {
    const first = [...unpaired][0];
    unpaired.delete(first);
    const a = exercises[first];

    let bestPartner: number | null = null;
    let bestScore = -1;

    for (const idx of unpaired) {
      const score = partnerScore(a, exercises[idx]);
      if (score > bestScore) {
        bestScore = score;
        bestPartner = idx;
      }
    }

    if (bestPartner !== null && bestScore > 0) {
      unpaired.delete(bestPartner);
      pairs.push([first, bestPartner]);
    } else {
      pairs.push([first]);
    }
  }

  return pairs;
}

export function getCurrentExerciseIndex(session: WorkoutSession): number {
  if (session.mode === 'superset' && session.supersetPairs?.length) {
    const pair = session.supersetPairs[session.pairIndex ?? 0];
    const slot = session.slotInPair ?? 0;
    return pair[slot] ?? session.currentExerciseIndex;
  }
  return session.currentExerciseIndex;
}

export function getSupersetPartner(
  session: WorkoutSession,
  exercises: WorkoutExercise[]
): WorkoutExercise | null {
  if (session.mode !== 'superset' || !session.supersetPairs?.length) return null;
  const pair = session.supersetPairs[session.pairIndex ?? 0];
  if (pair.length < 2) return null;
  const partnerIdx = pair[1 - (session.slotInPair ?? 0)];
  return exercises[partnerIdx] ?? null;
}

export function getNextExerciseForSession(
  session: WorkoutSession,
  exercises: WorkoutExercise[]
): WorkoutExercise | null {
  if (session.mode !== 'superset' || !session.supersetPairs?.length) {
    return getNextExercise(exercises, session.currentExerciseIndex);
  }

  const pairIndex = session.pairIndex ?? 0;
  const slot = session.slotInPair ?? 0;
  const setNum = session.currentSet;
  const pair = session.supersetPairs[pairIndex];

  if (slot === 0 && pair.length > 1) {
    const partnerIdx = pair[1];
    if (exercises[partnerIdx].sets >= setNum) {
      return exercises[partnerIdx];
    }
  }

  const nextSet = setNum + 1;
  for (let s = 0; s < pair.length; s++) {
    if (exercises[pair[s]].sets >= nextSet) {
      return exercises[pair[s]];
    }
  }

  const nextPair = session.supersetPairs[pairIndex + 1];
  if (nextPair) return exercises[nextPair[0]] ?? null;
  return null;
}

export function advanceSupersetSession(
  session: WorkoutSession,
  exercises: WorkoutExercise[]
): WorkoutSession {
  const pairs = session.supersetPairs!;
  const pairIndex = session.pairIndex ?? 0;
  const slot = session.slotInPair ?? 0;
  const setNum = session.currentSet;
  const pair = pairs[pairIndex];

  if (slot === 0 && pair.length > 1) {
    const partnerIdx = pair[1];
    if (exercises[partnerIdx].sets >= setNum) {
      return {
        ...session,
        slotInPair: 1,
        currentExerciseIndex: partnerIdx,
      };
    }
  }

  const nextSet = setNum + 1;
  for (let s = 0; s < pair.length; s++) {
    if (exercises[pair[s]].sets >= nextSet) {
      return {
        ...session,
        slotInPair: s as 0 | 1,
        currentSet: nextSet,
        currentExerciseIndex: pair[s],
      };
    }
  }

  const nextPairIndex = pairIndex + 1;
  if (nextPairIndex >= pairs.length) {
    return { ...session, isActive: false, isPaused: true };
  }

  const nextPair = pairs[nextPairIndex];
  return {
    ...session,
    pairIndex: nextPairIndex,
    slotInPair: 0,
    currentSet: 1,
    currentExerciseIndex: nextPair[0],
  };
}

export function estimateExerciseSec(exercise: WorkoutExercise, mode: WorkoutMode): number {
  const repTime = exercise.reps * SECONDS_PER_REP;
  const rest = mode === 'superset' ? 0 : REST_STANDARD_SEC;
  return exercise.sets * (repTime + rest);
}

export function estimateDayDurationSec(exercises: WorkoutExercise[], mode: WorkoutMode): number {
  if (exercises.length === 0) return 0;
  if (mode === 'superset') {
    const pairs = buildSupersetPairs(exercises);
    let total = 0;
    for (const pair of pairs) {
      const maxSets = Math.max(...pair.map((i) => exercises[i].sets));
      const avgReps =
        pair.reduce((sum, i) => sum + exercises[i].reps, 0) / pair.length;
      total += maxSets * (avgReps * SECONDS_PER_REP);
      total += REST_BETWEEN_PAIRS_SEC;
    }
    return total;
  }
  return exercises.reduce((sum, ex) => sum + estimateExerciseSec(ex, mode), 0);
}

export function suggestModeForDuration(durationMin: WorkoutDuration): WorkoutMode {
  return durationMin === 30 ? 'superset' : 'standard';
}

export function formatRemaining(sec: number): string {
  const m = Math.max(0, Math.floor(sec / 60));
  const s = Math.max(0, sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function getSessionRemainingSec(
  session: WorkoutSession,
  exercises: WorkoutExercise[]
): number {
  const totalTarget = session.durationMin * 60;
  return Math.max(0, totalTarget - session.elapsedSec);
}

export function getNextExercise(
  exercises: WorkoutExercise[],
  currentIndex: number
): WorkoutExercise | null {
  if (currentIndex + 1 < exercises.length) return exercises[currentIndex + 1];
  return null;
}

export function buildNotificationBody(
  day: DayWorkout,
  exercises: WorkoutExercise[],
  session: WorkoutSession
): { title: string; body: string } {
  const currentIdx = getCurrentExerciseIndex(session);
  const current = exercises[currentIdx];
  const next = getNextExerciseForSession(session, exercises);
  const remaining = formatRemaining(getSessionRemainingSec(session, exercises));

  if (!current) {
    return { title: `Anatolic · ${day.title}`, body: 'Workout complete!' };
  }

  const setLine = `Set ${session.currentSet}/${current.sets}`;
  const nextLine = next ? `Next: ${next.name}` : 'Last exercise';
  return {
    title: `Anatolic · ${day.title}`,
    body: `${current.name} · ${setLine} · ${nextLine} · ${remaining} left`,
  };
}

export function formatSetLabel(session: WorkoutSession, exercise: WorkoutExercise): string {
  if (session.mode === 'superset' && session.supersetPairs?.length) {
    const slot = session.slotInPair ?? 0;
    const suffix = slot === 1 ? ' · Superset B' : ' · Superset A';
    return `Set ${session.currentSet} of ${exercise.sets}${suffix}`;
  }
  return `Set ${session.currentSet} of ${exercise.sets}`;
}

export function createSessionId(): string {
  return `ws_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
