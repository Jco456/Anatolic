export type ExercisePoseId =
  | 'bench_press'
  | 'incline_press'
  | 'cable_fly'
  | 'pushup'
  | 'dip'
  | 'deadlift'
  | 'pullup'
  | 'barbell_row'
  | 'lat_pulldown'
  | 'seated_row'
  | 'ohp'
  | 'arnold_press'
  | 'lateral_raise'
  | 'face_pull'
  | 'rear_delt_fly'
  | 'curl'
  | 'preacher_curl'
  | 'hammer_curl'
  | 'tricep_pushdown'
  | 'skullcrusher'
  | 'squat'
  | 'front_squat'
  | 'rdl'
  | 'leg_press'
  | 'leg_curl'
  | 'leg_extension'
  | 'lunge'
  | 'bulgarian_split'
  | 'hip_thrust'
  | 'calf_raise'
  | 'plank'
  | 'cable_crunch'
  | 'hanging_leg_raise'
  | 'russian_twist'
  | 'mountain_climber'
  | 'treadmill'
  | 'bike'
  | 'rower'
  | 'jump_rope';

export const EXERCISE_POSE_MAP: Record<string, ExercisePoseId> = {
  ex_bench: 'bench_press',
  ex_incline_db: 'incline_press',
  ex_cable_fly: 'cable_fly',
  ex_pushup: 'pushup',
  ex_dips: 'dip',
  ex_deadlift: 'deadlift',
  ex_pullup: 'pullup',
  ex_chinup: 'pullup',
  ex_barbell_row: 'barbell_row',
  ex_lat_pulldown: 'lat_pulldown',
  ex_seated_row: 'seated_row',
  ex_ohp: 'ohp',
  ex_arnold_press: 'arnold_press',
  ex_lateral_raise: 'lateral_raise',
  ex_face_pull: 'face_pull',
  ex_rear_delt_fly: 'rear_delt_fly',
  ex_curl: 'curl',
  ex_preacher_curl: 'preacher_curl',
  ex_hammer_curl: 'hammer_curl',
  ex_tricep_push: 'tricep_pushdown',
  ex_skullcrusher: 'skullcrusher',
  ex_squat: 'squat',
  ex_front_squat: 'front_squat',
  ex_rdl: 'rdl',
  ex_leg_press: 'leg_press',
  ex_leg_curl: 'leg_curl',
  ex_leg_extension: 'leg_extension',
  ex_lunge: 'lunge',
  ex_bulgarian_split: 'bulgarian_split',
  ex_hip_thrust: 'hip_thrust',
  ex_calf_raise: 'calf_raise',
  ex_plank: 'plank',
  ex_crunch: 'cable_crunch',
  ex_hanging_leg: 'hanging_leg_raise',
  ex_russian_twist: 'russian_twist',
  ex_mountain_climber: 'mountain_climber',
  ex_treadmill: 'treadmill',
  ex_bike: 'bike',
  ex_rower: 'rower',
  ex_jump_rope: 'jump_rope',
};

export function getExercisePoseId(exerciseId: string): ExercisePoseId {
  return EXERCISE_POSE_MAP[exerciseId] ?? 'bench_press';
}
