import { supabase } from '@/src/lib/supabase';
import { EXERCISE_LIBRARY } from '@/src/data/exercises';
import { ChatMessage } from '@/src/features/nutrition/types';
import { CoachContext } from '@/src/features/nutrition/coachContext';
import { UserProfile } from '@/src/features/profile/types';
import {
  AiWeeklyPlanResponse,
  PersonalizePlanInput,
} from '@/src/ai/buildWorkoutPlanPrompt';

function buildExerciseCatalog(): string {
  return EXERCISE_LIBRARY.map(
    (ex) => `${ex.id} | ${ex.name} | ${ex.muscleGroup} | ${ex.equipment} | ${ex.difficulty}`
  ).join('\n');
}

function profileSnapshot(profile: UserProfile | null) {
  if (!profile) return null;
  return {
    name: profile.name,
    age: profile.age,
    sex: profile.sex,
    goal: profile.goal,
    weightKg: profile.weightKg,
    heightCm: profile.heightCm,
    activityLevel: profile.activityLevel,
    dietaryPreference: profile.dietaryPreference,
    macros: profile.macros,
    workoutPreferences: profile.workoutPreferences,
    bodyGoals: profile.bodyGoals,
    focusAreas: profile.focusAreas,
  };
}

function coachContextSnapshot(ctx: CoachContext | null | undefined) {
  if (!ctx) return null;
  return {
    dateKey: ctx.dateKey,
    todayWorkout: ctx.todayWorkout,
    dailyNutrition: ctx.dailyNutrition,
  };
}

type FunctionError = {
  message?: string;
  context?: { status?: number; body?: string };
};

function parseFunctionError(error: FunctionError): string {
  const status = error.context?.status;
  let serverMessage: string | undefined;

  if (error.context?.body) {
    try {
      const parsed = JSON.parse(error.context.body) as { error?: string; message?: string };
      serverMessage = parsed.error ?? parsed.message;
    } catch {
      // ignore parse errors
    }
  }

  if (status === 401) {
    return 'Session expired. Sign out and sign in again to use live AI.';
  }
  if (status === 429) {
    return serverMessage ?? 'Daily AI limit reached. Try again tomorrow.';
  }
  if (status === 502 || status === 503) {
    return (
      serverMessage ??
      'AI service unavailable. Deploy Edge Functions and set GROQ_API_KEY in Supabase secrets.'
    );
  }
  if (status === 404) {
    return 'AI backend not found. Run: npx supabase functions deploy nutrition-chat';
  }

  if (serverMessage) return serverMessage;
  if (error.message?.includes('Failed to send a request')) {
    return 'Cannot reach Supabase Edge Functions. Check your internet and project URL.';
  }
  return error.message ?? 'AI request failed. Try again or continue as guest.';
}

export async function fetchNutritionReply(
  messages: ChatMessage[],
  profile: UserProfile | null,
  coachContext?: CoachContext | null
): Promise<string> {
  const { data, error } = await supabase.functions.invoke('nutrition-chat', {
    body: {
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      profile: profileSnapshot(profile),
      coachContext: coachContextSnapshot(coachContext),
    },
  });

  if (error) throw new Error(parseFunctionError(error));
  if (!data?.reply) throw new Error('Empty response from nutrition AI.');
  return data.reply as string;
}

export async function fetchWorkoutPlan(
  profile: UserProfile,
  input: PersonalizePlanInput
): Promise<AiWeeklyPlanResponse> {
  const { data, error } = await supabase.functions.invoke('generate-workout-plan', {
    body: {
      profile: profileSnapshot(profile),
      input,
      exerciseCatalog: buildExerciseCatalog(),
    },
  });

  if (error) throw new Error(parseFunctionError(error));
  if (!data?.days) throw new Error('Invalid plan response from AI.');
  return data as AiWeeklyPlanResponse;
}

export async function fetchMealParse(
  description: string,
  profile: UserProfile | null,
  slot?: string
): Promise<{
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
  summary: string;
  confidence: string;
}> {
  const { data, error } = await supabase.functions.invoke('nutrition-parse-meal', {
    body: {
      description,
      slot,
      profile: profileSnapshot(profile),
    },
  });

  if (error) throw new Error(parseFunctionError(error));
  if (!data?.protein && data?.protein !== 0) {
    throw new Error('Invalid meal parse response.');
  }
  return data as {
    protein: number;
    carbs: number;
    fat: number;
    calories: number;
    summary: string;
    confidence: string;
  };
}
