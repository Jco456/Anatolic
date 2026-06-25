export type FitnessGoal = 'cut' | 'maintain' | 'bulk';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Sex = 'male' | 'female';
export type DietaryPreference = 'none' | 'vegetarian' | 'vegan' | 'keto' | 'paleo';

export type { BodyGoal, FocusArea } from './bodyGoals';
import type { BodyGoal, FocusArea } from './bodyGoals';
export type { BodyComposition, TransformationGoal, ProfileHistoryEntry } from './bodyMetrics';
import type { BodyComposition } from './bodyMetrics';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type EquipmentAccess = 'full_gym' | 'home_dumbbells' | 'bodyweight';
export type WorkoutSplit = 'auto' | 'push_pull_legs' | 'upper_lower' | 'full_body';

export interface WorkoutPreferences {
  daysPerWeek: 1 | 2 | 3 | 4 | 5 | 6;
  experienceLevel: ExperienceLevel;
  equipment: EquipmentAccess;
  split: WorkoutSplit;
}

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  goal: FitnessGoal;
  activityLevel: ActivityLevel;
  dietaryPreference: DietaryPreference;
  workoutPreferences: WorkoutPreferences;
  bodyGoals?: BodyGoal[];
  focusAreas?: FocusArea[];
  bodyComposition?: BodyComposition;
  initialWeightKg?: number;
  targetWeightKg?: number;
  startBodyFatPercent?: number;
  targetBodyFatPercent?: number;
  targetSkeletalMuscleMassKg?: number;
  aiTargetSummary?: string;
  programWeeks?: number;
  macros: MacroTargets;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileFormData {
  name: string;
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  goal: FitnessGoal;
  activityLevel: ActivityLevel;
  dietaryPreference: DietaryPreference;
  workoutPreferences: WorkoutPreferences;
  bodyGoals?: BodyGoal[];
  focusAreas?: FocusArea[];
  bodyComposition?: BodyComposition;
  initialWeightKg?: number;
  targetWeightKg?: number;
  startBodyFatPercent?: number;
  targetBodyFatPercent?: number;
  targetSkeletalMuscleMassKg?: number;
  programWeeks?: number;
  aiTargetSummary?: string;
}

export const DEFAULT_WORKOUT_PREFERENCES: WorkoutPreferences = {
  daysPerWeek: 4,
  experienceLevel: 'intermediate',
  equipment: 'full_gym',
  split: 'auto',
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary',
  light: 'Lightly Active',
  moderate: 'Moderately Active',
  active: 'Very Active',
  very_active: 'Extra Active',
};

export const GOAL_LABELS: Record<FitnessGoal, string> = {
  cut: 'Cut / Lose Fat',
  maintain: 'Maintain',
  bulk: 'Bulk / Build Muscle',
};

export const DIET_LABELS: Record<DietaryPreference, string> = {
  none: 'No Restrictions',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  keto: 'Keto',
  paleo: 'Paleo',
};

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  beginner: 'Beginner (< 1 year)',
  intermediate: 'Intermediate (1–3 years)',
  advanced: 'Advanced (3+ years)',
};

export const EQUIPMENT_LABELS: Record<EquipmentAccess, string> = {
  full_gym: 'Full Gym',
  home_dumbbells: 'Home / Dumbbells',
  bodyweight: 'Bodyweight Only',
};

export const SPLIT_LABELS: Record<WorkoutSplit, string> = {
  auto: 'Auto (recommended)',
  push_pull_legs: 'Push / Pull / Legs',
  upper_lower: 'Upper / Lower',
  full_body: 'Full Body',
};

export const DAYS_PER_WEEK_OPTIONS: WorkoutPreferences['daysPerWeek'][] = [1, 2, 3, 4, 5, 6];
export const RECOMMENDED_DAYS_PER_WEEK: WorkoutPreferences['daysPerWeek'][] = [3, 4];
