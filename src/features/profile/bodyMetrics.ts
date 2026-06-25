export interface BodyComposition {
  bodyFatPercent?: number;
  skeletalMuscleMassKg?: number;
  visceralFatLevel?: number;
}

export interface TransformationGoal {
  initialWeightKg?: number;
  targetWeightKg?: number;
  startBodyFatPercent?: number;
  targetBodyFatPercent?: number;
  targetSkeletalMuscleMassKg?: number;
  programWeeks?: number;
}

export interface ProfileHistoryEntry {
  id: string;
  recordedAt: string;
  weightKg: number;
  heightCm?: number;
  bodyFatPercent?: number;
  skeletalMuscleMassKg?: number;
  source: 'onboarding' | 'profile_edit' | 'deep_personalize' | 'manual';
  note?: string;
}

export const DEFAULT_PROGRAM_WEEKS = 12;
