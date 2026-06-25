export type BodyView = 'front' | 'back';
export type RegionId =
  | 'chest'
  | 'upperBack'
  | 'midBack'
  | 'lats'
  | 'traps'
  | 'frontDelts'
  | 'sideDelts'
  | 'rearDelts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'hipFlexors'
  | 'cardio';

export interface MuscleRegionMeta {
  view: BodyView;
  regionId: RegionId;
  label: string;
}

const MUSCLE_REGION_LOOKUP: Record<string, MuscleRegionMeta> = {
  pectorals: { view: 'front', regionId: 'chest', label: 'Chest' },
  'upper chest': { view: 'front', regionId: 'chest', label: 'Upper Chest' },
  'lower chest': { view: 'front', regionId: 'chest', label: 'Lower Chest' },
  lats: { view: 'back', regionId: 'lats', label: 'Lats' },
  rhomboids: { view: 'back', regionId: 'midBack', label: 'Mid Back' },
  traps: { view: 'back', regionId: 'traps', label: 'Traps' },
  'erector spinae': { view: 'back', regionId: 'midBack', label: 'Lower Back' },
  'front delts': { view: 'front', regionId: 'frontDelts', label: 'Front Delts' },
  'side delts': { view: 'front', regionId: 'sideDelts', label: 'Side Delts' },
  'rear delts': { view: 'back', regionId: 'rearDelts', label: 'Rear Delts' },
  'rotator cuff': { view: 'back', regionId: 'rearDelts', label: 'Rotator Cuff' },
  biceps: { view: 'front', regionId: 'biceps', label: 'Biceps' },
  brachialis: { view: 'front', regionId: 'biceps', label: 'Brachialis' },
  triceps: { view: 'back', regionId: 'triceps', label: 'Triceps' },
  forearms: { view: 'front', regionId: 'forearms', label: 'Forearms' },
  'rectus abdominis': { view: 'front', regionId: 'abs', label: 'Abs' },
  'transverse abdominis': { view: 'front', regionId: 'abs', label: 'Core' },
  'lower abs': { view: 'front', regionId: 'abs', label: 'Lower Abs' },
  obliques: { view: 'front', regionId: 'obliques', label: 'Obliques' },
  quads: { view: 'front', regionId: 'quads', label: 'Quads' },
  hamstrings: { view: 'back', regionId: 'hamstrings', label: 'Hamstrings' },
  glutes: { view: 'back', regionId: 'glutes', label: 'Glutes' },
  calves: { view: 'back', regionId: 'calves', label: 'Calves' },
  'hip flexors': { view: 'front', regionId: 'hipFlexors', label: 'Hip Flexors' },
  core: { view: 'front', regionId: 'abs', label: 'Core' },
  back: { view: 'back', regionId: 'midBack', label: 'Back' },
  'upper back': { view: 'back', regionId: 'upperBack', label: 'Upper Back' },
  'cardiovascular system': { view: 'front', regionId: 'cardio', label: 'Cardio' },
  shoulders: { view: 'front', regionId: 'frontDelts', label: 'Shoulders' },
  arms: { view: 'front', regionId: 'biceps', label: 'Arms' },
  legs: { view: 'front', regionId: 'quads', label: 'Legs' },
};

export function resolveMuscleRegion(muscleName: string): MuscleRegionMeta | null {
  const key = muscleName.toLowerCase().trim();
  if (MUSCLE_REGION_LOOKUP[key]) return MUSCLE_REGION_LOOKUP[key];
  for (const [lookupKey, meta] of Object.entries(MUSCLE_REGION_LOOKUP)) {
    if (key.includes(lookupKey) || lookupKey.includes(key)) return meta;
  }
  return null;
}

export function resolveExerciseMuscleMap(
  primaryMuscles: string[],
  secondaryMuscles?: string[]
): { view: BodyView; primaryRegions: RegionId[]; secondaryRegions: RegionId[]; labels: string[] } {
  const primaryRegions: RegionId[] = [];
  const secondaryRegions: RegionId[] = [];
  const labels: string[] = [];
  let backCount = 0;
  let frontCount = 0;

  for (const m of primaryMuscles) {
    const meta = resolveMuscleRegion(m);
    if (meta) {
      if (!primaryRegions.includes(meta.regionId)) primaryRegions.push(meta.regionId);
      if (!labels.includes(meta.label)) labels.push(meta.label);
      if (meta.view === 'back') backCount++;
      else frontCount++;
    }
  }

  for (const m of secondaryMuscles ?? []) {
    const meta = resolveMuscleRegion(m);
    if (meta && !primaryRegions.includes(meta.regionId)) {
      if (!secondaryRegions.includes(meta.regionId)) secondaryRegions.push(meta.regionId);
      if (meta.view === 'back') backCount++;
      else frontCount++;
    }
  }

  return {
    view: backCount > frontCount ? 'back' : 'front',
    primaryRegions,
    secondaryRegions,
    labels,
  };
}
