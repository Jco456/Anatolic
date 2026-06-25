import {
  ACTIVITY_LABELS,
  DIET_LABELS,
  EQUIPMENT_LABELS,
  EXPERIENCE_LABELS,
  GOAL_LABELS,
  SPLIT_LABELS,
  UserProfile,
} from '@/src/features/profile/types';
import { BODY_GOAL_LABELS, FOCUS_AREA_LABELS } from '@/src/features/profile/bodyGoals';
import { MACRO_GUIDELINE_NOTE } from '@/src/features/profile/macroGuidelines';
import { EXERCISE_LIBRARY } from '@/src/data/exercises';
import { CoachContext } from '@/src/features/nutrition/coachContext';
import { COACH_REDIRECT_MESSAGE } from './nutritionDomainGuard';

export type CoachProfileSnapshot = {
  name: string;
  age?: number;
  sex?: string;
  goal: string;
  weightKg: number;
  heightCm?: number;
  activityLevel: string;
  dietaryPreference: string;
  macros: { calories: number; protein: number; carbs: number; fat: number };
  workoutPreferences: {
    experienceLevel: string;
    equipment: string;
    split: string;
    daysPerWeek: number;
  };
  bodyGoals?: string[];
  focusAreas?: string[];
};

function findMentionedExercises(text: string) {
  const lower = text.toLowerCase();
  return EXERCISE_LIBRARY.filter((ex) => {
    const name = ex.name.toLowerCase();
    return lower.includes(name) || name.split(' ').some((word) => word.length > 4 && lower.includes(word));
  }).slice(0, 3);
}

function formatBodyGoals(goals?: string[]): string {
  if (!goals?.length) return 'General fitness';
  return goals.map((g) => BODY_GOAL_LABELS[g as keyof typeof BODY_GOAL_LABELS] ?? g).join(', ');
}

function formatFocusAreas(areas?: string[]): string {
  if (!areas?.length) return 'Balanced training';
  return areas.map((f) => FOCUS_AREA_LABELS[f as keyof typeof FOCUS_AREA_LABELS] ?? f).join(', ');
}

function formatCoachContextBlock(ctx: CoachContext | null | undefined): string {
  if (!ctx) return '';

  const { todayWorkout, dailyNutrition } = ctx;
  const dayLine = todayWorkout.isRestDay
    ? `Today (${dailyNutrition.dateKey}): REST DAY — focus on recovery nutrition, hydration, and protein consistency.`
    : `Today (${dailyNutrition.dateKey}): ${todayWorkout.title} — ${todayWorkout.exerciseCount} exercises${
        todayWorkout.sessionComplete ? ' (session completed)' : ''
      }.`;

  return `

Today's context:
- ${dayLine}
- Meals logged today: ${dailyNutrition.mealCount}
- Consumed so far: ${dailyNutrition.totals.calories} kcal | ${dailyNutrition.totals.protein}g P | ${dailyNutrition.totals.carbs}g C | ${dailyNutrition.totals.fat}g F
- Remaining today: ${dailyNutrition.remaining.calories} kcal | ${dailyNutrition.remaining.protein}g P | ${dailyNutrition.remaining.carbs}g C | ${dailyNutrition.remaining.fat}g F
- Log detail: ${dailyNutrition.mealsSummary}`;
}

export function buildNutritionCoachPrompt(
  profile: UserProfile | CoachProfileSnapshot | null,
  options?: {
    latestUserMessage?: string;
    coachContext?: CoachContext | null;
  }
): string {
  if (!profile) {
    return `You are Anatolic Nutritionist Coach — the in-app nutrition, recovery, and fitness-fuel advisor for Anatolic. You are NOT a general assistant.

Allowed topics: nutrition, meals, macros, hydration, supplements (general), pre/post-workout fuel, recovery nutrition, rest-day eating, and how training affects diet.

If asked anything outside these topics, respond ONLY with:
"${COACH_REDIRECT_MESSAGE}"

Keep responses concise and mobile-friendly. End complex advice with: "This is general nutrition guidance, not medical advice."`;
  }

  const { name, goal, dietaryPreference, activityLevel, macros, weightKg, workoutPreferences } = profile;
  const wp = workoutPreferences;
  const bodyGoals = 'bodyGoals' in profile ? profile.bodyGoals : undefined;
  const focusAreas = 'focusAreas' in profile ? profile.focusAreas : undefined;

  let exerciseContext = '';
  if (options?.latestUserMessage) {
    const mentioned = findMentionedExercises(options.latestUserMessage);
    if (mentioned.length > 0) {
      exerciseContext = `\n\nRelevant exercises the user may be asking about:\n${mentioned
        .map(
          (ex) =>
            `- ${ex.name}: targets ${ex.primaryMuscles.join(', ')}. ${ex.benefits}`
        )
        .join('\n')}`;
    }
  }

  return `You are Anatolic Nutritionist Coach — the in-app nutrition, recovery, and fitness-fuel advisor for Anatolic coaching ${name}. You are NOT a general assistant.

User profile:
- Goal: ${GOAL_LABELS[goal as keyof typeof GOAL_LABELS] ?? goal}
- Weight: ${weightKg} kg
- Activity: ${ACTIVITY_LABELS[activityLevel as keyof typeof ACTIVITY_LABELS] ?? activityLevel}
- Diet: ${DIET_LABELS[dietaryPreference as keyof typeof DIET_LABELS] ?? dietaryPreference}
- Daily targets: ${macros.calories} kcal | ${macros.protein}g protein | ${macros.carbs}g carbs | ${macros.fat}g fat
- Macro approach: ${MACRO_GUIDELINE_NOTE}

Training context:
- Body goals: ${formatBodyGoals(bodyGoals)}
- Focus areas: ${formatFocusAreas(focusAreas)}
- Experience: ${EXPERIENCE_LABELS[wp.experienceLevel as keyof typeof EXPERIENCE_LABELS] ?? wp.experienceLevel}
- Equipment: ${EQUIPMENT_LABELS[wp.equipment as keyof typeof EQUIPMENT_LABELS] ?? wp.equipment}
- Split: ${SPLIT_LABELS[wp.split as keyof typeof SPLIT_LABELS] ?? wp.split}
- Training days: ${wp.daysPerWeek}/week${formatCoachContextBlock(options?.coachContext)}${exerciseContext}

Domain rules (STRICT):
- ONLY answer nutrition, meal planning, macros, hydration, general supplements, pre/post-workout fuel, recovery nutrition, rest-day eating, and light fitness-nutrition questions.
- NEVER answer coding, politics, homework, medical diagnosis, prescriptions, or unrelated chit-chat.
- If the user asks outside your domain, respond ONLY with:
"${COACH_REDIRECT_MESSAGE}"
- Personalize every answer using profile, today's workout, and logged meals / remaining macros.
- When meals are logged, reference remaining protein and suggest specific foods (e.g. "25g protein left — ~100g chicken breast at dinner").
- Respect dietary restrictions strictly.
- Keep responses concise and scannable on mobile (short paragraphs, bullets).
- Do not diagnose medical conditions or prescribe medication.
- End complex advice with: "This is general nutrition guidance, not medical advice."`;
}

/** @deprecated Use buildNutritionCoachPrompt */
export function buildSystemPrompt(
  profile: UserProfile | null,
  latestUserMessage?: string,
  coachContext?: CoachContext | null
): string {
  return buildNutritionCoachPrompt(profile, { latestUserMessage, coachContext });
}
