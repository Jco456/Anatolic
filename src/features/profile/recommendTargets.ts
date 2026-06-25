import { BodyGoal } from './bodyGoals';
import { FitnessGoal, UserProfile } from './types';

export interface TargetRecommendationInput {
  goal: FitnessGoal;
  bodyGoals: BodyGoal[];
  daysPerWeek?: number;
  notes?: string;
}

export interface RecommendedTargets {
  targetWeightKg: number;
  programWeeks: number;
  targetSkeletalMuscleMassKg?: number;
  summary: string;
  rationale: string;
}

function primaryBodyGoal(bodyGoals: BodyGoal[]): BodyGoal | null {
  return bodyGoals[0] ?? null;
}

function clampWeight(kg: number, min = 40, max = 200): number {
  return Math.round(Math.min(max, Math.max(min, kg)) * 10) / 10;
}

function estimateMuscleMass(weightKg: number, sex: UserProfile['sex']): number {
  const base = sex === 'male' ? weightKg * 0.42 : weightKg * 0.36;
  return Math.round(base * 10) / 10;
}

export function recommendBodyTargets(
  profile: UserProfile,
  input: TargetRecommendationInput
): RecommendedTargets {
  const { weightKg, heightCm, age, sex, workoutPreferences } = profile;
  const bg = primaryBodyGoal(input.bodyGoals);
  const experience = workoutPreferences.experienceLevel;

  let targetWeight = weightKg;
  let programWeeks = 12;
  let muscleDelta = 0;
  let direction: 'cut' | 'gain' | 'recomp' | 'maintain' = 'maintain';

  const cutSignals = ['lose_fat', 'tone_define', 'rehab_return', 'stress_relief'];
  const gainSignals = ['build_muscle', 'get_stronger', 'powerlifting', 'glute_focus', 'upper_body_focus'];
  const recompSignals = ['recomposition', 'athletic_performance', 'endurance', 'core_strength'];

  if (input.goal === 'cut' || (bg && cutSignals.includes(bg))) {
    direction = 'cut';
    const pct = age > 40 ? 0.08 : 0.1;
    targetWeight = weightKg * (1 - pct);
    programWeeks = experience === 'beginner' ? 16 : 12;
    muscleDelta = 0;
  } else if (input.goal === 'bulk' || (bg && gainSignals.includes(bg))) {
    direction = 'gain';
    const pct = experience === 'advanced' ? 0.08 : experience === 'intermediate' ? 0.06 : 0.05;
    targetWeight = weightKg * (1 + pct);
    programWeeks = experience === 'beginner' ? 20 : 16;
    muscleDelta = weightKg * 0.02;
  } else if (bg && recompSignals.includes(bg)) {
    direction = 'recomp';
    targetWeight = weightKg;
    programWeeks = 14;
    muscleDelta = weightKg * 0.015;
  } else {
    direction = 'maintain';
    targetWeight = weightKg;
    programWeeks = 10;
  }

  const bmi = weightKg / ((heightCm / 100) ** 2);
  if (direction === 'cut' && bmi < 22) {
    targetWeight = weightKg * 0.97;
    programWeeks = 10;
  }
  if (direction === 'gain' && bmi > 28) {
    targetWeight = weightKg * 1.03;
  }

  targetWeight = clampWeight(targetWeight);
  const baseMuscle = profile.bodyComposition?.skeletalMuscleMassKg ?? estimateMuscleMass(weightKg, sex);
  const targetMuscle =
    muscleDelta > 0 ? Math.round((baseMuscle + muscleDelta) * 10) / 10 : undefined;

  const goalLabel =
    direction === 'cut'
      ? 'fat loss'
      : direction === 'gain'
        ? 'lean mass gain'
        : direction === 'recomp'
          ? 'recomposition'
          : 'performance maintenance';

  const delta = Math.abs(targetWeight - weightKg);
  const summary =
    direction === 'maintain'
      ? `Hold ${weightKg} kg while improving strength and conditioning over ${programWeeks} weeks.`
      : `${weightKg} kg → ${targetWeight} kg over ${programWeeks} weeks (${goalLabel}).`;

  const rationale = [
    `Based on your ${input.goal} focus`,
    bg ? `and ${bg.replace(/_/g, ' ')} goal` : '',
    `at ${weightKg} kg (${heightCm} cm, age ${age}).`,
    direction === 'cut'
      ? `A ${delta.toFixed(1)} kg gradual cut preserves muscle at ~${profile.macros.protein} g protein/day.`
      : direction === 'gain'
        ? `A ${delta.toFixed(1)} kg lean gain with ${input.daysPerWeek ?? workoutPreferences.daysPerWeek} training days supports progressive overload.`
        : `Program length matches your ${experience} experience level.`,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    targetWeightKg: targetWeight,
    programWeeks,
    targetSkeletalMuscleMassKg: targetMuscle,
    summary,
    rationale,
  };
}
