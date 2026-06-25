import { ExerciseTemplate } from '@/src/features/workouts/types';

export type ExerciseRepLabel = 'reps' | 'minutes';

export interface ExerciseDisplayConfig {
  repLabel: ExerciseRepLabel;
  showWeight: boolean;
  repStep: number;
  formatRepValue: (value: number) => string;
}

export function getExerciseDisplayConfig(template: ExerciseTemplate | undefined): ExerciseDisplayConfig {
  const repLabel = template?.repLabel ?? 'reps';
  const showWeight = !(template?.hideWeight ?? false);

  return {
    repLabel,
    showWeight,
    repStep: repLabel === 'minutes' ? 1 : 1,
    formatRepValue: (value) => (repLabel === 'minutes' ? String(value) : String(value)),
  };
}

export function formatExerciseDoneLine(
  exercise: { sets: number; reps: number; weightKg: number },
  template: ExerciseTemplate | undefined
): string {
  const { repLabel, showWeight } = getExerciseDisplayConfig(template);
  const repPart = repLabel === 'minutes' ? `${exercise.reps} min` : `${exercise.reps} reps`;
  const base = `${exercise.sets} sets · ${repPart}`;
  if (!showWeight || exercise.weightKg <= 0) return base;
  const w = Number.isInteger(exercise.weightKg) ? exercise.weightKg : exercise.weightKg.toFixed(1);
  return `${base} · ${w} kg`;
}
