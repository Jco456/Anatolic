import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export type UserProfileSnapshot = {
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

export type CoachContextSnapshot = {
  dateKey: string;
  todayWorkout: {
    title: string;
    isRestDay: boolean;
    sessionComplete: boolean;
    exerciseCount: number;
  };
  dailyNutrition: {
    dateKey: string;
    mealCount: number;
    totals: { calories: number; protein: number; carbs: number; fat: number };
    remaining: { calories: number; protein: number; carbs: number; fat: number };
    mealsSummary: string;
  };
};

export const COACH_REDIRECT_MESSAGE =
  "I'm your Anatolic Nutritionist Coach — I can help with meals, macros, recovery fuel, and training-day nutrition. Try asking about today's protein target, what to eat after your workout, or log a meal you've eaten.";

const GOAL_LABELS: Record<string, string> = {
  cut: 'Cut / Lose Fat',
  maintain: 'Maintain',
  bulk: 'Bulk / Build Muscle',
};

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: 'Sedentary',
  light: 'Lightly Active',
  moderate: 'Moderately Active',
  active: 'Very Active',
  very_active: 'Extra Active',
};

export const DIET_LABELS: Record<string, string> = {
  none: 'No Restrictions',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  keto: 'Keto',
  paleo: 'Paleo',
};

const EXPERIENCE_LABELS: Record<string, string> = {
  beginner: 'Beginner (< 1 year)',
  intermediate: 'Intermediate (1–3 years)',
  advanced: 'Advanced (3+ years)',
};

const EQUIPMENT_LABELS: Record<string, string> = {
  full_gym: 'Full Gym',
  home_dumbbells: 'Home / Dumbbells',
  bodyweight: 'Bodyweight Only',
};

const SPLIT_LABELS: Record<string, string> = {
  auto: 'Auto (recommended)',
  push_pull_legs: 'Push / Pull / Legs',
  upper_lower: 'Upper / Lower',
  full_body: 'Full Body',
};

const BODY_GOAL_LABELS: Record<string, string> = {
  lose_fat: 'Lose fat and reveal muscle',
  build_muscle: 'Build muscle size and shape',
  recomposition: 'Lose fat while building muscle',
  tone_define: 'Tone and define physique',
  get_stronger: 'Get stronger on key lifts',
  powerlifting: 'Maximize squat, bench, and deadlift',
  athletic_performance: 'Sport and athletic performance',
  endurance: 'Improve stamina and conditioning',
  stay_healthy: 'Stay fit and healthy long-term',
  mobility_flexibility: 'Mobility and joint health',
  stress_relief: 'Exercise for stress relief',
  rehab_return: 'Return safely after time off or injury',
  glute_focus: 'Prioritize glutes and legs',
  upper_body_focus: 'Prioritize chest, back, and arms',
  core_strength: 'Build a stronger core',
};

const FOCUS_AREA_LABELS: Record<string, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  arms: 'Arms',
  core: 'Core',
  glutes: 'Glutes',
  legs: 'Legs',
  full_body: 'Full body',
};

function formatBodyGoals(goals?: string[]): string {
  if (!goals?.length) return 'General fitness';
  return goals.map((g) => BODY_GOAL_LABELS[g] ?? g).join(', ');
}

function formatFocusAreas(areas?: string[]): string {
  if (!areas?.length) return 'Balanced training';
  return areas.map((f) => FOCUS_AREA_LABELS[f] ?? f).join(', ');
}

function formatCoachContextBlock(ctx: CoachContextSnapshot | null | undefined): string {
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

export function buildSystemPrompt(
  profile: UserProfileSnapshot | null,
  latestUserMessage?: string,
  coachContext?: CoachContextSnapshot | null
): string {
  if (!profile) {
    return `You are Anatolic Nutritionist Coach — the in-app nutrition, recovery, and fitness-fuel advisor for Anatolic. You are NOT a general assistant.

Allowed topics: nutrition, meals, macros, hydration, supplements (general), pre/post-workout fuel, recovery nutrition, rest-day eating, and how training affects diet.

If asked anything outside these topics, respond ONLY with:
"${COACH_REDIRECT_MESSAGE}"

Keep responses concise and mobile-friendly. End complex advice with: "This is general nutrition guidance, not medical advice."`;
  }

  const { name, goal, dietaryPreference, activityLevel, macros, weightKg, workoutPreferences } =
    profile;
  const wp = workoutPreferences;

  return `You are Anatolic Nutritionist Coach — the in-app nutrition, recovery, and fitness-fuel advisor for Anatolic coaching ${name}. You are NOT a general assistant.

User profile:
- Goal: ${GOAL_LABELS[goal] ?? goal}
- Weight: ${weightKg} kg
- Activity: ${ACTIVITY_LABELS[activityLevel] ?? activityLevel}
- Diet: ${DIET_LABELS[dietaryPreference] ?? dietaryPreference}
- Daily targets: ${macros.calories} kcal | ${macros.protein}g protein | ${macros.carbs}g carbs | ${macros.fat}g fat

Training context:
- Body goals: ${formatBodyGoals(profile.bodyGoals)}
- Focus areas: ${formatFocusAreas(profile.focusAreas)}
- Experience: ${EXPERIENCE_LABELS[wp.experienceLevel] ?? wp.experienceLevel}
- Equipment: ${EQUIPMENT_LABELS[wp.equipment] ?? wp.equipment}
- Split: ${SPLIT_LABELS[wp.split] ?? wp.split}
- Training days: ${wp.daysPerWeek}/week${formatCoachContextBlock(coachContext)}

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

export function buildChatMessages(
  messages: Array<{ role: string; content: string }>
): Array<{ role: string; content: string }> {
  const conversational = messages.filter(
    (m) => !(m.role === 'assistant' && isErrorContent(m.content))
  );

  let start = 0;
  while (start < conversational.length && conversational[start].role !== 'user') {
    start += 1;
  }

  return conversational.slice(start).slice(-8);
}

function isErrorContent(content: string): boolean {
  return (
    content.includes('free tier limit') ||
    content.includes('Invalid API key') ||
    content.includes('AI request failed') ||
    content.includes('rate limit') ||
    content.startsWith('⚠️')
  );
}

export function buildOpenAiMessages(
  systemPrompt: string,
  messages: Array<{ role: string; content: string }>
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const recent = buildChatMessages(messages);
  return [
    { role: 'system', content: systemPrompt },
    ...recent.map((m) => ({
      role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
      content: m.content,
    })),
  ];
}

export function buildWorkoutPlanPrompt(
  profile: UserProfileSnapshot & { age: number; sex: string; activityLevel: string },
  input: {
    bodyGoals: string[];
    daysPerWeek: number;
    goal: string;
    split: string;
    focusAreas: string[];
    notes?: string;
  },
  exerciseCatalog: string
): string {
  const wp = profile.workoutPreferences;

  const bodyGoalsText =
    input.bodyGoals.length > 0
      ? input.bodyGoals.map((g) => BODY_GOAL_LABELS[g] ?? g).join('; ')
      : 'General fitness';
  const focusText =
    input.focusAreas.length > 0 ? input.focusAreas.join('; ') : 'Balanced training';

  return `You are Anatolic's expert strength coach. Build a personalized 7-day weekly gym plan as JSON only.

USER PROFILE:
- Name: ${profile.name}, Age: ${profile.age}, Sex: ${profile.sex}
- Weight: ${profile.weightKg} kg, Goal: ${GOAL_LABELS[input.goal] ?? input.goal}
- Activity: ${ACTIVITY_LABELS[profile.activityLevel] ?? profile.activityLevel}
- Experience: ${EXPERIENCE_LABELS[wp.experienceLevel] ?? wp.experienceLevel}
- Equipment: ${EQUIPMENT_LABELS[wp.equipment] ?? wp.equipment}
- Training days requested: ${input.daysPerWeek} per week
- Body goals: ${bodyGoalsText}
- Split preference: ${SPLIT_LABELS[input.split] ?? input.split}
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
5. Match equipment (${EQUIPMENT_LABELS[wp.equipment] ?? wp.equipment}) and experience (${EXPERIENCE_LABELS[wp.experienceLevel] ?? wp.experienceLevel}).
6. ${input.goal === 'cut' ? 'Higher reps, include cardio.' : input.goal === 'bulk' ? 'Prioritize compounds, moderate-high volume.' : 'Balanced volume and recovery.'}
7. 4-6 exercises per training day. Sets 2-5, reps 6-20.

EXERCISE CATALOG:
${exerciseCatalog}`;
}

export async function checkRateLimit(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  feature: string,
  limit: number
): Promise<boolean> {
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from('ai_usage')
    .select('count')
    .eq('user_id', userId)
    .eq('feature', feature)
    .eq('date', today)
    .maybeSingle();

  const count = (data as { count?: number } | null)?.count ?? 0;
  if (count >= limit) return false;

  await supabase.from('ai_usage').upsert(
    {
      user_id: userId,
      feature,
      date: today,
      count: count + 1,
    },
    { onConflict: 'user_id,feature,date' }
  );

  return true;
}
