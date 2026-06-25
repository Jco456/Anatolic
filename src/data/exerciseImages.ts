/**
 * Per-exercise visual assets.
 * Primary visuals use SVG pose illustrations via ExercisePoseImage.
 */
export { EXERCISE_POSE_MAP, getExercisePoseId } from '@/src/data/exercisePoses';

/** Legacy muscle-group PNGs used as list fallback only */
export const EXERCISE_IMAGES = {
  chest: require('@/assets/exercises/chest.png'),
  back: require('@/assets/exercises/back.png'),
  shoulders: require('@/assets/exercises/shoulders.png'),
  arms: require('@/assets/exercises/arms.png'),
  legs: require('@/assets/exercises/legs.png'),
  core: require('@/assets/exercises/core.png'),
  cardio: require('@/assets/exercises/cardio.png'),
} as const;

export function imageForMuscle(muscle: keyof typeof EXERCISE_IMAGES): number {
  return EXERCISE_IMAGES[muscle];
}
