import {
  ActivityLevel,
  ExperienceLevel,
  FitnessGoal,
} from './types';
import type { BodyGoal } from './bodyGoals';

/**
 * Evidence-informed wellness ranges (NHS, ISSN/ACSM general guidance).
 * Not medical advice.
 */
export const MACRO_GUIDELINE_NOTE =
  'Targets use training-friendly presets (~1.6–1.8 g protein/kg). Adjusted for goal, age, activity, and training focus. Not medical advice.';

export interface MacroInput {
  weightKg: number;
  age: number;
  goal: FitnessGoal;
  activityLevel: ActivityLevel;
  experienceLevel: ExperienceLevel;
  bodyGoals?: BodyGoal[];
}

const BASE_PROTEIN_PER_KG: Record<FitnessGoal, number> = {
  maintain: 1.7,
  cut: 1.85,
  bulk: 1.8,
};

const GOAL_CALORIE_ADJUSTMENT: Record<FitnessGoal, number> = {
  cut: -300,
  maintain: 0,
  bulk: 200,
};

const MIN_FAT_PER_KG = 0.6;

function hasEnduranceFocus(bodyGoals?: BodyGoal[]): boolean {
  return (
    bodyGoals?.some((g) =>
      ['endurance', 'athletic_performance', 'stress_relief'].includes(g)
    ) ?? false
  );
}

function hasStrengthFocus(bodyGoals?: BodyGoal[]): boolean {
  return (
    bodyGoals?.some((g) =>
      ['get_stronger', 'powerlifting', 'build_muscle', 'recomposition'].includes(g)
    ) ?? false
  );
}

export function getProteinPerKg(input: MacroInput): number {
  let protein = BASE_PROTEIN_PER_KG[input.goal];

  if (input.activityLevel === 'active' || input.activityLevel === 'very_active') {
    protein += 0.1;
  }
  if (input.experienceLevel === 'advanced') protein += 0.05;
  if (input.age >= 50) protein += 0.1;
  if (hasStrengthFocus(input.bodyGoals)) protein += 0.05;
  if (input.goal === 'cut') protein += 0.15;

  return Math.min(protein, 2.2);
}

export function getGoalCalorieAdjustment(goal: FitnessGoal): number {
  return GOAL_CALORIE_ADJUSTMENT[goal];
}

export function getCarbShareOfRemainingKcal(input: MacroInput): number {
  let share = 0.45;

  if (input.goal === 'cut') share = 0.38;
  if (input.goal === 'bulk' || hasStrengthFocus(input.bodyGoals)) share = 0.5;
  if (hasEnduranceFocus(input.bodyGoals)) share = 0.55;
  if (input.activityLevel === 'active' || input.activityLevel === 'very_active') share += 0.05;
  if (input.age >= 50) share -= 0.03;
  if (input.experienceLevel === 'advanced') share += 0.02;

  return Math.min(Math.max(share, 0.3), 0.6);
}

export function getMinFatPerKg(): number {
  return MIN_FAT_PER_KG;
}

export function getFatCalorieRatio(input: MacroInput): number {
  if (hasEnduranceFocus(input.bodyGoals)) return 0.25;
  if (input.goal === 'cut') return 0.28;
  return 0.3;
}
