export type BodyGoal =
  | 'lose_fat'
  | 'build_muscle'
  | 'recomposition'
  | 'tone_define'
  | 'get_stronger'
  | 'powerlifting'
  | 'athletic_performance'
  | 'endurance'
  | 'stay_healthy'
  | 'mobility_flexibility'
  | 'stress_relief'
  | 'rehab_return'
  | 'glute_focus'
  | 'upper_body_focus'
  | 'core_strength';

export type FocusArea =
  | 'strength'
  | 'hypertrophy'
  | 'fat_loss'
  | 'endurance'
  | 'mobility'
  | 'athletic';

export const BODY_GOAL_GROUPS: { title: string; goals: { id: BodyGoal; label: string }[] }[] = [
  {
    title: 'Composition',
    goals: [
      { id: 'lose_fat', label: 'Lose fat' },
      { id: 'build_muscle', label: 'Build muscle' },
      { id: 'recomposition', label: 'Recomposition' },
      { id: 'tone_define', label: 'Tone & define' },
    ],
  },
  {
    title: 'Performance',
    goals: [
      { id: 'get_stronger', label: 'Get stronger' },
      { id: 'powerlifting', label: 'Powerlifting' },
      { id: 'athletic_performance', label: 'Athletic performance' },
      { id: 'endurance', label: 'Endurance' },
    ],
  },
  {
    title: 'Health',
    goals: [
      { id: 'stay_healthy', label: 'Stay healthy' },
      { id: 'mobility_flexibility', label: 'Mobility & flexibility' },
      { id: 'stress_relief', label: 'Stress relief' },
      { id: 'rehab_return', label: 'Return after injury' },
    ],
  },
  {
    title: 'Focus areas',
    goals: [
      { id: 'glute_focus', label: 'Glute focus' },
      { id: 'upper_body_focus', label: 'Upper body focus' },
      { id: 'core_strength', label: 'Core strength' },
    ],
  },
];

export const BODY_GOAL_OPTIONS = BODY_GOAL_GROUPS.flatMap((g) => g.goals);

export const BODY_GOAL_LABELS: Record<BodyGoal, string> = {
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

export const FOCUS_AREA_OPTIONS: { id: FocusArea; label: string }[] = [
  { id: 'strength', label: 'Strength' },
  { id: 'hypertrophy', label: 'Muscle growth' },
  { id: 'fat_loss', label: 'Fat loss' },
  { id: 'endurance', label: 'Endurance' },
  { id: 'mobility', label: 'Mobility' },
  { id: 'athletic', label: 'Athletic' },
];

export const FOCUS_AREA_LABELS: Record<FocusArea, string> = {
  strength: 'Build strength on main lifts',
  hypertrophy: 'Muscle growth and volume',
  fat_loss: 'Fat loss with conditioning',
  endurance: 'Cardio and work capacity',
  mobility: 'Mobility and joint health',
  athletic: 'Athletic performance',
};

export const DEFAULT_BODY_GOALS: BodyGoal[] = ['build_muscle'];
export const DEFAULT_FOCUS_AREAS: FocusArea[] = ['hypertrophy'];
