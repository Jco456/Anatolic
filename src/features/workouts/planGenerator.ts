import { EXERCISE_LIBRARY } from '@/src/data/exercises';
import { FitnessGoal, UserProfile, WorkoutPreferences, WorkoutSplit } from '@/src/features/profile/types';
import {
  ExerciseDifficulty,
  ExerciseEquipment,
  ExerciseTemplate,
  MuscleGroup,
  WeeklySchedule,
  WorkoutTemplateId,
  createDefaultSchedule,
  createWorkoutExercise,
} from './types';
import type { ExerciseWeightLog } from '@/src/services/exerciseWeightLog';

interface DayBlueprint {
  title: string;
  focus: string;
  muscles: MuscleGroup[];
  pickCount: number;
}

const TRAINING_DAY_INDICES: Record<WorkoutPreferences['daysPerWeek'], number[]> = {
  1: [2],
  2: [1, 4],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
};

const EQUIPMENT_ALLOWED: Record<WorkoutPreferences['equipment'], ExerciseEquipment[]> = {
  full_gym: ['barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 'cardio'],
  home_dumbbells: ['dumbbell', 'bodyweight', 'cardio'],
  bodyweight: ['bodyweight', 'cardio'],
};

const DIFFICULTY_ALLOWED: Record<
  WorkoutPreferences['experienceLevel'],
  ExerciseDifficulty[]
> = {
  beginner: ['beginner', 'intermediate'],
  intermediate: ['beginner', 'intermediate', 'advanced'],
  advanced: ['beginner', 'intermediate', 'advanced'],
};

const COMPOUND_RANK: Record<ExerciseTemplate['movement'], number> = {
  compound: 0,
  isolation: 1,
};

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function resolveSplit(preferences: WorkoutPreferences): WorkoutSplit {
  if (preferences.split !== 'auto') return preferences.split;
  if (preferences.daysPerWeek <= 2) return 'full_body';
  if (preferences.daysPerWeek <= 3) return 'full_body';
  if (preferences.daysPerWeek === 4) return 'upper_lower';
  return 'push_pull_legs';
}

function getDayBlueprints(split: WorkoutSplit, daysPerWeek: WorkoutPreferences['daysPerWeek']): DayBlueprint[] {
  if (split === 'full_body') {
    return Array.from({ length: daysPerWeek }, (_, i) => ({
      title: `Full Body ${i + 1}`,
      focus: 'Full Body · Chest, Back, Legs, Core',
      muscles: ['chest', 'back', 'legs', 'shoulders', 'core'] as MuscleGroup[],
      pickCount: 5,
    }));
  }

  if (split === 'upper_lower') {
    const pattern: DayBlueprint[] = [
      {
        title: 'Upper Body A',
        focus: 'Upper · Chest, Back, Shoulders, Arms',
        muscles: ['chest', 'back', 'shoulders', 'arms'],
        pickCount: 5,
      },
      {
        title: 'Lower Body A',
        focus: 'Lower · Legs, Core',
        muscles: ['legs', 'core'],
        pickCount: 4,
      },
      {
        title: 'Upper Body B',
        focus: 'Upper · Chest, Back, Shoulders, Arms',
        muscles: ['chest', 'back', 'shoulders', 'arms'],
        pickCount: 5,
      },
      {
        title: 'Lower Body B',
        focus: 'Lower · Legs, Core',
        muscles: ['legs', 'core'],
        pickCount: 4,
      },
    ];
    return pattern.slice(0, daysPerWeek);
  }

  const ppl: DayBlueprint[] = [
    {
      title: 'Push Day',
      focus: 'Push · Chest, Shoulders, Triceps',
      muscles: ['chest', 'shoulders', 'arms'],
      pickCount: 5,
    },
    {
      title: 'Pull Day',
      focus: 'Pull · Back, Biceps',
      muscles: ['back', 'arms'],
      pickCount: 5,
    },
    {
      title: 'Leg Day',
      focus: 'Legs · Quads, Hamstrings, Glutes',
      muscles: ['legs', 'core'],
      pickCount: 5,
    },
    {
      title: 'Push Day B',
      focus: 'Push · Chest, Shoulders, Triceps',
      muscles: ['chest', 'shoulders', 'arms'],
      pickCount: 4,
    },
    {
      title: 'Pull Day B',
      focus: 'Pull · Back, Biceps',
      muscles: ['back', 'arms'],
      pickCount: 4,
    },
    {
      title: 'Leg Day B',
      focus: 'Legs · Quads, Hamstrings, Glutes',
      muscles: ['legs', 'core'],
      pickCount: 4,
    },
  ];
  return ppl.slice(0, daysPerWeek);
}

function filterByPreferences(
  templates: ExerciseTemplate[],
  equipment: WorkoutPreferences['equipment'],
  experience: WorkoutPreferences['experienceLevel']
): ExerciseTemplate[] {
  const allowedEquipment = EQUIPMENT_ALLOWED[equipment];
  const allowedDifficulty = DIFFICULTY_ALLOWED[experience];
  return templates.filter(
    (e) => allowedEquipment.includes(e.equipment) && allowedDifficulty.includes(e.difficulty)
  );
}

function sortCandidates(
  pool: ExerciseTemplate[],
  rand: () => number
): ExerciseTemplate[] {
  return [...pool].sort((a, b) => {
    const compoundDiff = COMPOUND_RANK[a.movement] - COMPOUND_RANK[b.movement];
    if (compoundDiff !== 0) return compoundDiff;
    return rand() - 0.5;
  });
}

function adjustVolume(
  template: ExerciseTemplate,
  experience: WorkoutPreferences['experienceLevel'],
  goal: FitnessGoal
): { sets: number; reps: number } {
  let sets = template.defaultSets;
  let reps = template.defaultReps;

  if (experience === 'beginner') {
    sets = Math.max(2, sets - 1);
    reps = template.muscleGroup === 'core' ? reps : Math.min(reps + 2, 15);
  } else if (experience === 'advanced') {
    sets += 1;
  }

  if (goal === 'cut' && template.muscleGroup !== 'core' && template.muscleGroup !== 'cardio') {
    reps = Math.min(reps + 2, 15);
  } else if (goal === 'bulk' && ['chest', 'back', 'legs'].includes(template.muscleGroup)) {
    sets += 1;
  }

  return { sets, reps };
}

function pickExercises(
  muscles: MuscleGroup[],
  count: number,
  equipment: WorkoutPreferences['equipment'],
  experience: WorkoutPreferences['experienceLevel'],
  usedIds: Set<string>,
  lastMuscle: MuscleGroup | null,
  rand: () => number
): ExerciseTemplate[] {
  const pool = filterByPreferences(EXERCISE_LIBRARY, equipment, experience).filter(
    (e) => muscles.includes(e.muscleGroup) && !usedIds.has(e.id)
  );

  const picked: ExerciseTemplate[] = [];
  const pickedMuscles: MuscleGroup[] = [];

  for (const muscle of muscles) {
    if (picked.length >= count) break;
    const candidates = sortCandidates(
      pool.filter(
        (e) =>
          e.muscleGroup === muscle &&
          !picked.some((p) => p.id === e.id) &&
          !(lastMuscle && muscle === lastMuscle && pickedMuscles[pickedMuscles.length - 1] === muscle)
      ),
      rand
    );
    const candidate = candidates[0];
    if (candidate) {
      picked.push(candidate);
      pickedMuscles.push(muscle);
      usedIds.add(candidate.id);
    }
  }

  while (picked.length < count) {
    const remaining = sortCandidates(
      pool.filter((e) => !picked.some((p) => p.id === e.id)),
      rand
    );
    const next = remaining.find(
      (e) => pickedMuscles[pickedMuscles.length - 1] !== e.muscleGroup
    ) ?? remaining[0];
    if (!next) break;
    picked.push(next);
    pickedMuscles.push(next.muscleGroup);
    usedIds.add(next.id);
  }

  return picked;
}

function warmupCooldownNote(experience: WorkoutPreferences['experienceLevel']): string {
  if (experience === 'beginner') {
    return ' · Warm-up: 5 min light cardio + mobility · Cool-down: stretch 5 min';
  }
  if (experience === 'advanced') {
    return ' · Warm-up: dynamic stretches + ramp sets · Cool-down: foam roll';
  }
  return ' · Warm-up: 5 min + activation · Cool-down: stretch major muscles';
}

export function generateWeeklyPlan(
  profile: UserProfile,
  seed?: number,
  weightLog: ExerciseWeightLog = {}
): WeeklySchedule {
  const prefs = profile.workoutPreferences;
  const split = resolveSplit(prefs);
  const blueprints = getDayBlueprints(split, prefs.daysPerWeek);
  const trainingDays = TRAINING_DAY_INDICES[prefs.daysPerWeek];
  const usedIds = new Set<string>();
  const rand = seededRandom(seed ?? Date.now());

  const schedule = createDefaultSchedule();
  let lastMuscle: MuscleGroup | null = null;

  schedule.days = schedule.days.map((day) => {
    const trainIndex = trainingDays.indexOf(day.dayIndex);
    if (trainIndex === -1) {
      return {
        ...day,
        title: 'Rest Day',
        focus: 'Recovery · Stretch, walk, or complete rest',
        exercises: [],
        completed: false,
      };
    }

    const blueprint = blueprints[trainIndex % blueprints.length];
    const templates = pickExercises(
      blueprint.muscles,
      blueprint.pickCount,
      prefs.equipment,
      prefs.experienceLevel,
      usedIds,
      lastMuscle,
      rand
    );

    if (templates.length > 0) {
      lastMuscle = templates[templates.length - 1].muscleGroup;
    }

    const exercises = templates.map((template) => {
      const volume = adjustVolume(template, prefs.experienceLevel, profile.goal);
      const exercise = createWorkoutExercise(template, {
        experienceLevel: prefs.experienceLevel,
        weightLog,
      });
      return { ...exercise, sets: volume.sets, reps: volume.reps };
    });

    return {
      ...day,
      title: blueprint.title,
      focus: blueprint.focus + warmupCooldownNote(prefs.experienceLevel),
      exercises,
      completed: false,
    };
  });

  return schedule;
}

export function isScheduleEmpty(schedule: WeeklySchedule): boolean {
  return schedule.days.every((d) => d.exercises.length === 0);
}

export function getTrainingDayCount(schedule: WeeklySchedule): number {
  return schedule.days.filter((d) => d.exercises.length > 0).length;
}

interface TemplateBlueprint {
  title: string;
  focus: string;
  muscles: MuscleGroup[];
  pickCount: number;
}

const TEMPLATE_BLUEPRINTS: Record<WorkoutTemplateId, TemplateBlueprint> = {
  full_body: {
    title: 'Full Body Workout',
    focus: 'Full Body · Chest, Back, Legs, Shoulders, Core',
    muscles: ['chest', 'back', 'legs', 'shoulders', 'core'],
    pickCount: 6,
  },
  upper_body: {
    title: 'Upper Body',
    focus: 'Upper · Chest, Back, Shoulders, Arms',
    muscles: ['chest', 'back', 'shoulders', 'arms'],
    pickCount: 5,
  },
  lower_body: {
    title: 'Lower Body',
    focus: 'Lower · Legs, Glutes, Core',
    muscles: ['legs', 'core'],
    pickCount: 5,
  },
  push: {
    title: 'Push Day',
    focus: 'Push · Chest, Shoulders, Triceps',
    muscles: ['chest', 'shoulders', 'arms'],
    pickCount: 5,
  },
  pull: {
    title: 'Pull Day',
    focus: 'Pull · Back, Biceps, Rear Delts',
    muscles: ['back', 'arms'],
    pickCount: 5,
  },
  legs: {
    title: 'Leg Day',
    focus: 'Legs · Quads, Hamstrings, Glutes, Calves',
    muscles: ['legs', 'core'],
    pickCount: 5,
  },
  cardio: {
    title: 'Cardio Session',
    focus: 'Cardio · Endurance, heart health, fat burn',
    muscles: ['cardio'],
    pickCount: 3,
  },
  hiit: {
    title: 'HIIT / Conditioning',
    focus: 'HIIT · Cardio, core, bodyweight circuits',
    muscles: ['cardio', 'core', 'legs'],
    pickCount: 5,
  },
  active_recovery: {
    title: 'Active Recovery',
    focus: 'Recovery · Light cardio, mobility, core',
    muscles: ['cardio', 'core'],
    pickCount: 3,
  },
};

export const WORKOUT_TEMPLATE_IDS = Object.keys(TEMPLATE_BLUEPRINTS) as WorkoutTemplateId[];

export function applyTemplateToDay(
  schedule: WeeklySchedule,
  dayIndex: number,
  templateId: WorkoutTemplateId,
  profile: UserProfile,
  seed?: number,
  weightLog: ExerciseWeightLog = {}
): WeeklySchedule {
  const prefs = profile.workoutPreferences;
  const blueprint = TEMPLATE_BLUEPRINTS[templateId];
  const rand = seededRandom(seed ?? Date.now());
  const usedIds = new Set<string>();

  const templates = pickExercises(
    blueprint.muscles,
    blueprint.pickCount,
    prefs.equipment,
    prefs.experienceLevel,
    usedIds,
    null,
    rand
  );

  const exercises = templates.map((template) => {
    const volume = adjustVolume(template, prefs.experienceLevel, profile.goal);
    const exercise = createWorkoutExercise(template, {
      experienceLevel: prefs.experienceLevel,
      weightLog,
    });
    return { ...exercise, sets: volume.sets, reps: volume.reps };
  });

  return {
    days: schedule.days.map((day) =>
      day.dayIndex === dayIndex
        ? {
            ...day,
            title: blueprint.title,
            focus: blueprint.focus + warmupCooldownNote(prefs.experienceLevel),
            workoutType: templateId,
            exercises,
            completed: false,
          }
        : day
    ),
  };
}
