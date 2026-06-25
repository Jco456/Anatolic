import {
  BodyGoal,
  BODY_GOAL_LABELS,
  FOCUS_AREA_LABELS,
  FocusArea,
} from '@/src/features/profile/bodyGoals';
import { FitnessGoal, UserProfile, WorkoutPreferences } from '@/src/features/profile/types';
import { EXERCISE_LIBRARY } from '@/src/data/exercises';
import {
  ACTIVITY_LABELS,
  EQUIPMENT_LABELS,
  EXPERIENCE_LABELS,
  GOAL_LABELS,
  SPLIT_LABELS,
} from '@/src/features/profile/types';

export type { BodyGoal, FocusArea };

export interface PersonalizePlanInput {
  bodyGoals: BodyGoal[];
  daysPerWeek: WorkoutPreferences['daysPerWeek'];
  goal: FitnessGoal;
  split: WorkoutPreferences['split'];
  focusAreas: FocusArea[];
  notes?: string;
}

export interface AiPlanExercise {
  exerciseId: string;
  sets: number;
  reps: number;
}

export interface AiPlanDay {
  dayIndex: number;
  title: string;
  focus: string;
  exercises: AiPlanExercise[];
}

export interface AiWeeklyPlanResponse {
  summary: string;
  days: AiPlanDay[];
}

export { BODY_GOAL_GROUPS, BODY_GOAL_OPTIONS } from '@/src/features/profile/bodyGoals';

export function buildWorkoutPlanPrompt(
  profile: UserProfile,
  input: PersonalizePlanInput
): string {
  const wp = profile.workoutPreferences;
  const exerciseCatalog = EXERCISE_LIBRARY.map(
    (ex) =>
      `${ex.id} | ${ex.name} | ${ex.muscleGroup} | ${ex.equipment} | ${ex.difficulty}`
  ).join('\n');

  const bodyGoalsText =
    input.bodyGoals.length > 0
      ? input.bodyGoals.map((g) => BODY_GOAL_LABELS[g] ?? g).join('; ')
      : 'General fitness';

  const focusText =
    input.focusAreas.length > 0
      ? input.focusAreas.map((f) => FOCUS_AREA_LABELS[f] ?? f).join('; ')
      : 'Balanced training';

  return `You are Anatolic's expert strength coach. Build a personalized 7-day weekly gym plan as JSON only.

USER PROFILE:
- Name: ${profile.name}, Age: ${profile.age}, Sex: ${profile.sex}
- Weight: ${profile.weightKg} kg, Goal: ${GOAL_LABELS[input.goal]}
- Activity: ${ACTIVITY_LABELS[profile.activityLevel]}
- Experience: ${EXPERIENCE_LABELS[wp.experienceLevel]}
- Equipment: ${EQUIPMENT_LABELS[wp.equipment]}
- Training days requested: ${input.daysPerWeek} per week
- Body goals: ${bodyGoalsText}
- Split preference: ${SPLIT_LABELS[input.split]}
- Focus areas: ${focusText}
${input.notes ? `- Extra notes: ${input.notes}` : ''}

RULES:
1. Return ONLY valid JSON matching this schema (no markdown):
{
  "summary": "1-2 sentence plan overview",
  "days": [
    {
      "dayIndex": 0,
      "title": "Workout title",
      "focus": "Short focus line",
      "exercises": [{ "exerciseId": "ex_bench", "sets": 4, "reps": 8 }]
    }
  ]
}
2. dayIndex must be 0-6 (Mon=0 … Sun=6). Include all 7 days.
3. Exactly ${input.daysPerWeek} training days with exercises; rest days have title "Rest Day", empty exercises[].
4. Use ONLY exerciseId values from the catalog below. Never invent IDs.
5. Match equipment (${EQUIPMENT_LABELS[wp.equipment]}) and experience (${EXPERIENCE_LABELS[wp.experienceLevel]}).
6. ${input.goal === 'cut' ? 'Higher reps, include cardio.' : input.goal === 'bulk' ? 'Prioritize compounds, moderate-high volume.' : 'Balanced volume and recovery.'}
7. 4-6 exercises per training day. Sets 2-5, reps 6-20.

EXERCISE CATALOG:
${exerciseCatalog}`;
}

export function parseAiWeeklyPlan(raw: string): AiWeeklyPlanResponse {
  const trimmed = raw.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('AI did not return valid JSON. Try again or use offline mode.');
  }
  const parsed = JSON.parse(jsonMatch[0]) as AiWeeklyPlanResponse;
  if (!parsed.days || !Array.isArray(parsed.days)) {
    throw new Error('Invalid plan format from AI.');
  }
  return parsed;
}
