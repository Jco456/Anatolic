import { ExperienceLevel } from '@/src/features/profile/types';
import { ExerciseEquipment } from '@/src/features/workouts/types';

/** Beginner-friendly starting weights (kg) — typical gym starting points. */
const BASE_WEIGHTS_KG: Record<string, number> = {
  ex_bench: 20,
  ex_incline_db: 10,
  ex_cable_fly: 8,
  ex_pushup: 0,
  ex_dips: 0,
  ex_deadlift: 40,
  ex_pullup: 0,
  ex_chinup: 0,
  ex_barbell_row: 25,
  ex_lat_pulldown: 25,
  ex_seated_row: 25,
  ex_ohp: 20,
  ex_arnold_press: 8,
  ex_lateral_raise: 6,
  ex_face_pull: 12,
  ex_rear_delt_fly: 6,
  ex_curl: 8,
  ex_preacher_curl: 10,
  ex_hammer_curl: 8,
  ex_tricep_push: 15,
  ex_skullcrusher: 15,
  ex_squat: 40,
  ex_front_squat: 30,
  ex_rdl: 35,
  ex_leg_press: 60,
  ex_leg_curl: 20,
  ex_leg_extension: 20,
  ex_lunge: 10,
  ex_bulgarian_split: 10,
  ex_hip_thrust: 40,
  ex_calf_raise: 20,
  ex_plank: 0,
  ex_crunch: 10,
  ex_hanging_leg: 0,
  ex_russian_twist: 8,
  ex_mountain_climber: 0,
  ex_treadmill: 0,
  ex_bike: 0,
  ex_rower: 0,
  ex_jump_rope: 0,
};

const EXPERIENCE_MULTIPLIER: Record<ExperienceLevel, number> = {
  beginner: 0.75,
  intermediate: 1,
  advanced: 1.25,
};

export function getDefaultWeightKg(
  exerciseId: string,
  equipment: ExerciseEquipment,
  experienceLevel: ExperienceLevel
): number {
  if (equipment === 'bodyweight' || equipment === 'cardio') return 0;
  const base = BASE_WEIGHTS_KG[exerciseId] ?? 15;
  const scaled = base * EXPERIENCE_MULTIPLIER[experienceLevel];
  return Math.round(scaled * 2) / 2;
}
