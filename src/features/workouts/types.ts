import { ExperienceLevel } from '@/src/features/profile/types';
import { resolveExerciseWeightKgSync } from '@/src/services/exerciseWeightLog';
import { getCurrentWeekKey } from './weekRollover';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'legs'
  | 'core'
  | 'cardio';

export type ExerciseEquipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'cardio';

export type ExerciseDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type ExerciseMovement = 'compound' | 'isolation';

export interface ExerciseTemplate {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  defaultSets: number;
  defaultReps: number;
  primaryMuscles: string[];
  secondaryMuscles?: string[];
  equipment: ExerciseEquipment;
  difficulty: ExerciseDifficulty;
  movement: ExerciseMovement;
  description: string;
  benefits: string;
  tutorialQuery: string;
  image: number;
  /** Show "minutes" instead of "reps" (e.g. plank) */
  repLabel?: 'reps' | 'minutes';
  /** Hide kg stepper when exercise has no load */
  hideWeight?: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  name: string;
  muscleGroup: MuscleGroup;
  sets: number;
  reps: number;
  weightKg: number;
  completed: boolean;
}

export interface DayWorkout {
  dayIndex: number;
  dayName: string;
  title: string;
  focus?: string;
  workoutType?: WorkoutTemplateId;
  exercises: WorkoutExercise[];
  completed: boolean;
  /** Set when a workout session is finished — completed exercises cannot be unchecked */
  sessionLocked?: boolean;
}

export type WorkoutDuration = 30 | 45 | 60;
export type WorkoutMode = 'standard' | 'superset';

export interface WorkoutSession {
  id: string;
  dayIndex: number;
  dayTitle: string;
  startedAt: string;
  durationMin: WorkoutDuration;
  mode: WorkoutMode;
  currentExerciseIndex: number;
  currentSet: number;
  elapsedSec: number;
  isPaused: boolean;
  isActive: boolean;
  /** Pairs of exercise indices for alternating superset mode */
  supersetPairs?: number[][];
  pairIndex?: number;
  slotInPair?: 0 | 1;
}

export type WorkoutTemplateId =
  | 'full_body'
  | 'upper_body'
  | 'lower_body'
  | 'push'
  | 'pull'
  | 'legs'
  | 'cardio'
  | 'hiit'
  | 'active_recovery';

export const WORKOUT_TEMPLATE_LABELS: Record<WorkoutTemplateId, string> = {
  full_body: 'Full Body',
  upper_body: 'Upper Body',
  lower_body: 'Lower Body',
  push: 'Push Day',
  pull: 'Pull Day',
  legs: 'Leg Day',
  cardio: 'Cardio',
  hiit: 'HIIT / Conditioning',
  active_recovery: 'Active Recovery',
};

export const WORKOUT_TEMPLATE_IDS = Object.keys(WORKOUT_TEMPLATE_LABELS) as WorkoutTemplateId[];

export interface WeeklySchedule {
  days: DayWorkout[];
  /** Monday-start week key (YYYY-MM-DD); used to reset completion state on new weeks */
  weekKey?: string;
}

export const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  arms: 'Arms',
  legs: 'Legs',
  core: 'Core',
  cardio: 'Cardio',
};

export function getTodayIndex(): number {
  const jsDay = new Date().getDay();
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function createWorkoutExercise(
  template: ExerciseTemplate,
  options?: {
    weightKg?: number;
    experienceLevel?: ExperienceLevel;
    weightLog?: Record<string, number>;
  }
): WorkoutExercise {
  const weightKg =
    options?.weightKg ??
    (options?.experienceLevel
      ? resolveExerciseWeightKgSync(template, options.experienceLevel, options.weightLog)
      : 0);

  return {
    id: `we_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    exerciseId: template.id,
    name: template.name,
    muscleGroup: template.muscleGroup,
    sets: template.defaultSets,
    reps: template.defaultReps,
    weightKg,
    completed: false,
  };
}

export function createDefaultSchedule(): WeeklySchedule {
  return {
    weekKey: getCurrentWeekKey(),
    days: DAY_NAMES.map((dayName, dayIndex) => ({
      dayIndex,
      dayName,
      title: getDefaultDayTitle(dayIndex),
      exercises: [],
      completed: false,
    })),
  };
}

function getDefaultDayTitle(dayIndex: number): string {
  const titles = [
    'Push Day',
    'Pull Day',
    'Leg Day',
    'Upper Body',
    'Lower Body',
    'Active Recovery',
    'Rest Day',
  ];
  return titles[dayIndex];
}

export function isDayFullyComplete(day: DayWorkout): boolean {
  return day.exercises.length > 0 && day.exercises.every((e) => e.completed);
}
