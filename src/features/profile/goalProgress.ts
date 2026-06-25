import { BODY_GOAL_LABELS } from './bodyGoals';
import { TransformationGoal } from './bodyMetrics';
import { MacroTargets, UserProfile } from './types';
import { WeeklySchedule } from '@/src/features/workouts/types';

export interface WeightProgress {
  start: number;
  current: number;
  target: number;
  percent: number;
  remainingKg: number;
  direction: 'gain' | 'lose' | 'maintain';
}

export function getWeightProgress(profile: UserProfile): WeightProgress | null {
  const start = profile.initialWeightKg ?? profile.weightKg;
  const target = profile.targetWeightKg;
  if (target == null) return null;

  const MAINTAIN_BAND_KG = 2.5;
  const deltaFromStart = Math.abs(target - start);
  const isMaintain = profile.goal === 'maintain' || deltaFromStart <= MAINTAIN_BAND_KG;

  if (!isMaintain && deltaFromStart < 0.1) return null;

  const current = profile.weightKg;

  if (isMaintain) {
    const distance = Math.abs(current - target);
    const percent = Math.min(100, Math.max(0, 100 - (distance / MAINTAIN_BAND_KG) * 100));
    return {
      start,
      current,
      target,
      percent,
      remainingKg: distance,
      direction: 'maintain',
    };
  }

  const direction = target > start ? 'gain' : 'lose';
  const totalDelta = target - start;
  const currentDelta = current - start;
  const percent = Math.min(100, Math.max(0, (currentDelta / totalDelta) * 100));

  return {
    start,
    current,
    target,
    percent,
    remainingKg: Math.abs(target - current),
    direction,
  };
}

export function getMacroCalorieShares(macros: MacroTargets) {
  const proteinKcal = macros.protein * 4;
  const carbsKcal = macros.carbs * 4;
  const fatKcal = macros.fat * 9;
  const total = proteinKcal + carbsKcal + fatKcal || 1;
  return {
    protein: proteinKcal / total,
    carbs: carbsKcal / total,
    fat: fatKcal / total,
    proteinKcal,
    carbsKcal,
    fatKcal,
  };
}

export function getSessionsTarget(profile: UserProfile): number {
  const weeks = profile.programWeeks ?? 12;
  return weeks * profile.workoutPreferences.daysPerWeek;
}

export function getSessionsRemaining(profile: UserProfile, completedSessions: number): number {
  return Math.max(0, getSessionsTarget(profile) - completedSessions);
}

export function getWeekCompletionCount(schedule: WeeklySchedule): number {
  return schedule.days.filter((d) => d.exercises.length > 0 && d.completed).length;
}

export function getGoalHeadline(profile: UserProfile): string {
  const wp = getWeightProgress(profile);
  if (wp) {
    if (wp.direction === 'maintain') return `Maintain at ${wp.target} kg`;
    return `Aiming to ${wp.target} kg`;
  }
  const primary = profile.bodyGoals?.[0];
  if (primary) return BODY_GOAL_LABELS[primary];
  return 'Your fitness journey';
}

export function formatTransformationSummary(goal: TransformationGoal, currentWeight: number): string | null {
  const start = goal.initialWeightKg;
  const target = goal.targetWeightKg;
  if (start == null || target == null) return null;
  const fatNote =
    goal.startBodyFatPercent != null && goal.targetBodyFatPercent != null
      ? ` · ${goal.startBodyFatPercent}% → ${goal.targetBodyFatPercent}% body fat`
      : '';
  return `${start} kg → ${target} kg (now ${currentWeight} kg)${fatNote}`;
}
