import { PersonalizePlanInput } from '@/src/ai/buildWorkoutPlanPrompt';
import { recommendBodyTargets } from './recommendTargets';
import { ProfileFormData, UserProfile } from './types';

export function buildPersonalizeProfileUpdate(
  profile: UserProfile,
  input: PersonalizePlanInput
): Partial<ProfileFormData> {
  const recommended = recommendBodyTargets(profile, {
    goal: input.goal,
    bodyGoals: input.bodyGoals,
    daysPerWeek: input.daysPerWeek,
    notes: input.notes,
  });

  return {
    goal: input.goal,
    bodyGoals: input.bodyGoals,
    focusAreas: input.focusAreas,
    workoutPreferences: {
      ...profile.workoutPreferences,
      daysPerWeek: input.daysPerWeek,
      split: input.split,
    },
    initialWeightKg: profile.initialWeightKg ?? profile.weightKg,
    targetWeightKg: recommended.targetWeightKg,
    programWeeks: recommended.programWeeks,
    targetSkeletalMuscleMassKg: recommended.targetSkeletalMuscleMassKg,
    aiTargetSummary: `${recommended.summary} ${recommended.rationale}`,
    ...(recommended.targetSkeletalMuscleMassKg != null
      ? {
          bodyComposition: {
            ...profile.bodyComposition,
            skeletalMuscleMassKg:
              profile.bodyComposition?.skeletalMuscleMassKg ?? recommended.targetSkeletalMuscleMassKg,
          },
        }
      : {}),
  };
}
