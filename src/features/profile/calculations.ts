import {
  ActivityLevel,
  DEFAULT_WORKOUT_PREFERENCES,
  FitnessGoal,
  MacroTargets,
  ProfileFormData,
  Sex,
  UserProfile,
} from './types';
import {
  getCarbShareOfRemainingKcal,
  getFatCalorieRatio,
  getGoalCalorieAdjustment,
  getMinFatPerKg,
  getProteinPerKg,
  MacroInput,
} from './macroGuidelines';
import { DEFAULT_BODY_GOALS, DEFAULT_FOCUS_AREAS } from './bodyGoals';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

function macroInputFromProfile(profile: Pick<UserProfile, 'weightKg' | 'age' | 'goal' | 'activityLevel' | 'workoutPreferences' | 'bodyGoals'>): MacroInput {
  return {
    weightKg: profile.weightKg,
    age: profile.age,
    goal: profile.goal,
    activityLevel: profile.activityLevel,
    experienceLevel: profile.workoutPreferences.experienceLevel,
    bodyGoals: profile.bodyGoals,
  };
}

export function calculateBMR(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export function calculateTDEE(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: Sex,
  activityLevel: ActivityLevel
): number {
  const bmr = calculateBMR(weightKg, heightCm, age, sex);
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

export function calculateMacrosFromInput(
  input: MacroInput,
  tdee: number
): MacroTargets {
  const calories = Math.max(1200, tdee + getGoalCalorieAdjustment(input.goal));
  const protein = Math.round(input.weightKg * getProteinPerKg(input));

  const fatFromRatio = Math.round((calories * getFatCalorieRatio(input)) / 9);
  const fatFromWeight = Math.round(input.weightKg * getMinFatPerKg());
  const fat = Math.max(fatFromRatio, fatFromWeight);

  const remainingKcal = Math.max(0, calories - protein * 4 - fat * 9);
  const carbs = Math.max(0, Math.round((remainingKcal * getCarbShareOfRemainingKcal(input)) / 4));

  return { calories, protein, carbs, fat };
}

export function calculateMacros(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: Sex,
  activityLevel: ActivityLevel,
  goal: FitnessGoal,
  experienceLevel = DEFAULT_WORKOUT_PREFERENCES.experienceLevel,
  bodyGoals?: UserProfile['bodyGoals']
): MacroTargets {
  const tdee = calculateTDEE(weightKg, heightCm, age, sex, activityLevel);
  return calculateMacrosFromInput(
    { weightKg, age, goal, activityLevel, experienceLevel, bodyGoals },
    tdee
  );
}

export function createProfileFromForm(data: ProfileFormData): UserProfile {
  const now = new Date().toISOString();
  const macros = calculateMacros(
    data.weightKg,
    data.heightCm,
    data.age,
    data.sex,
    data.activityLevel,
    data.goal,
    data.workoutPreferences?.experienceLevel,
    data.bodyGoals
  );

  return {
    id: `user_${Date.now()}`,
    ...data,
    workoutPreferences: data.workoutPreferences ?? DEFAULT_WORKOUT_PREFERENCES,
    bodyGoals: data.bodyGoals ?? DEFAULT_BODY_GOALS,
    focusAreas: data.focusAreas ?? DEFAULT_FOCUS_AREAS,
    initialWeightKg: data.initialWeightKg ?? data.weightKg,
    programWeeks: data.programWeeks ?? 12,
    macros,
    createdAt: now,
    updatedAt: now,
  };
}

export function updateProfile(profile: UserProfile, data: Partial<ProfileFormData>): UserProfile {
  const merged = {
    ...profile,
    ...data,
    workoutPreferences: {
      ...profile.workoutPreferences,
      ...(data.workoutPreferences ?? {}),
    },
    bodyGoals: data.bodyGoals ?? profile.bodyGoals,
    focusAreas: data.focusAreas ?? profile.focusAreas,
    bodyComposition: data.bodyComposition ?? profile.bodyComposition,
    initialWeightKg: profile.initialWeightKg ?? data.initialWeightKg ?? profile.weightKg,
    aiTargetSummary: data.aiTargetSummary ?? profile.aiTargetSummary,
    targetWeightKg: data.targetWeightKg ?? profile.targetWeightKg,
    programWeeks: data.programWeeks ?? profile.programWeeks,
    targetSkeletalMuscleMassKg: data.targetSkeletalMuscleMassKg ?? profile.targetSkeletalMuscleMassKg,
  };
  const macros = calculateMacrosFromInput(
    macroInputFromProfile(merged),
    calculateTDEE(merged.weightKg, merged.heightCm, merged.age, merged.sex, merged.activityLevel)
  );

  return {
    ...merged,
    macros,
    updatedAt: new Date().toISOString(),
  };
}

export function getGreeting(name: string): string {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${name}`;
  if (hour < 17) return `Good afternoon, ${name}`;
  return `Good evening, ${name}`;
}

export function normalizeProfile(profile: UserProfile): UserProfile {
  const withPrefs = profile.workoutPreferences
    ? profile
    : { ...profile, workoutPreferences: DEFAULT_WORKOUT_PREFERENCES };

  const macros = calculateMacrosFromInput(
    macroInputFromProfile(withPrefs),
    calculateTDEE(
      withPrefs.weightKg,
      withPrefs.heightCm,
      withPrefs.age,
      withPrefs.sex,
      withPrefs.activityLevel
    )
  );

  return {
    ...withPrefs,
    bodyGoals: withPrefs.bodyGoals ?? DEFAULT_BODY_GOALS,
    focusAreas: withPrefs.focusAreas ?? DEFAULT_FOCUS_AREAS,
    macros,
  };
}
