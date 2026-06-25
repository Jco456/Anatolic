import { getExerciseById, EXERCISE_LIBRARY } from '@/src/data/exercises';
import {
  AiWeeklyPlanResponse,
  PersonalizePlanInput,
} from '@/src/ai/buildWorkoutPlanPrompt';
import { fetchWorkoutPlan } from '@/src/services/aiProxy';
import { UserProfile } from '@/src/features/profile/types';
import { generateWeeklyPlan } from '@/src/features/workouts/planGenerator';
import { getExerciseWeightLog } from '@/src/services/exerciseWeightLog';
import {
  WeeklySchedule,
  createDefaultSchedule,
  createWorkoutExercise,
} from '@/src/features/workouts/types';

function resolveExerciseId(requestedId: string, nameHint?: string): string | null {
  const byId = getExerciseById(requestedId);
  if (byId) return byId.id;

  const lower = (nameHint ?? requestedId).toLowerCase();
  const byName = EXERCISE_LIBRARY.find(
    (ex) => ex.name.toLowerCase() === lower || ex.id === requestedId
  );
  if (byName) return byName.id;

  const fuzzy = EXERCISE_LIBRARY.find((ex) => ex.name.toLowerCase().includes(lower));
  return fuzzy?.id ?? null;
}

export async function applyAiPlanToSchedule(
  aiPlan: AiWeeklyPlanResponse,
  profile: UserProfile
): Promise<WeeklySchedule> {
  const weightLog = await getExerciseWeightLog();
  const base = createDefaultSchedule();
  const aiDayMap = new Map(aiPlan.days.map((d) => [d.dayIndex, d]));

  return {
    days: base.days.map((day) => {
      const aiDay = aiDayMap.get(day.dayIndex);
      if (!aiDay || aiDay.exercises.length === 0) {
        return {
          ...day,
          title: aiDay?.title ?? 'Rest Day',
          focus: aiDay?.focus ?? 'Recovery · Stretch, walk, or complete rest',
          exercises: [],
          completed: false,
          workoutType: undefined,
        };
      }

      const exercises = aiDay.exercises
        .map((item) => {
          const exerciseId = resolveExerciseId(item.exerciseId);
          if (!exerciseId) return null;
          const template = getExerciseById(exerciseId)!;
          const exercise = createWorkoutExercise(template, {
            experienceLevel: profile.workoutPreferences.experienceLevel,
            weightLog,
          });
          return {
            ...exercise,
            sets: Math.min(Math.max(item.sets, 2), 6),
            reps: Math.min(Math.max(item.reps, 4), 25),
          };
        })
        .filter((e): e is NonNullable<typeof e> => e !== null);

      return {
        ...day,
        title: aiDay.title,
        focus: aiDay.focus,
        exercises,
        completed: false,
        workoutType: undefined,
      };
    }),
  };
}

export async function buildRuleBasedPlan(
  profile: UserProfile,
  input: PersonalizePlanInput
): Promise<WeeklySchedule> {
  const weightLog = await getExerciseWeightLog();
  const merged: UserProfile = {
    ...profile,
    goal: input.goal,
    workoutPreferences: {
      ...profile.workoutPreferences,
      daysPerWeek: input.daysPerWeek,
      split: input.split,
    },
  };
  return generateWeeklyPlan(merged, Date.now(), weightLog);
}

export interface PersonalizedPlanResult {
  schedule: WeeklySchedule;
  summary: string;
  usedAi: boolean;
}

export async function buildPersonalizedWeeklyPlan(
  profile: UserProfile,
  input: PersonalizePlanInput,
  options: { useAi?: boolean; isSignedIn?: boolean }
): Promise<PersonalizedPlanResult> {
  const useAi = options.useAi !== false && options.isSignedIn === true;

  if (useAi) {
    const aiPlan = await fetchWorkoutPlan(profile, input);
    return {
      schedule: await applyAiPlanToSchedule(aiPlan, profile),
      summary: aiPlan.summary,
      usedAi: true,
    };
  }

  const schedule = await buildRuleBasedPlan(profile, input);
  return {
    schedule,
    summary: `Built a ${input.daysPerWeek}-day ${input.goal} plan from your equipment and experience settings.`,
    usedAi: false,
  };
}
