import {
  ExerciseDifficulty,
  ExerciseEquipment,
  ExerciseTemplate,
  MuscleGroup,
} from '@/src/features/workouts/types';
import { EXERCISE_IMAGES } from '@/src/data/exerciseImages';

export type { ExerciseTemplate };

function ex(
  partial: Omit<ExerciseTemplate, 'image'> & { muscleGroup: MuscleGroup }
): ExerciseTemplate {
  return { ...partial, image: EXERCISE_IMAGES[partial.muscleGroup] };
}

export const EXERCISE_LIBRARY: ExerciseTemplate[] = [
  ex({
    id: 'ex_bench',
    name: 'Barbell Bench Press',
    muscleGroup: 'chest',
    defaultSets: 4,
    defaultReps: 8,
    primaryMuscles: ['Pectorals', 'Triceps'],
    secondaryMuscles: ['Front Delts'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Lie flat on a bench, feet planted. Grip the bar slightly wider than shoulders, lower to mid-chest with control, then press up without bouncing.',
    benefits: 'Builds overall chest mass and pressing strength for push-day performance.',
    tutorialQuery: 'barbell bench press form tutorial',
  }),
  ex({
    id: 'ex_incline_db',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'chest',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Upper Chest', 'Front Delts'],
    secondaryMuscles: ['Triceps'],
    equipment: 'dumbbell',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Set bench to 30–45°. Press dumbbells up and slightly together at the top; lower with elbows at ~45° from your torso.',
    benefits: 'Targets the upper chest for a fuller, balanced physique.',
    tutorialQuery: 'incline dumbbell press tutorial',
  }),
  ex({
    id: 'ex_cable_fly',
    name: 'Cable Flyes',
    muscleGroup: 'chest',
    defaultSets: 3,
    defaultReps: 12,
    primaryMuscles: ['Pectorals'],
    secondaryMuscles: ['Front Delts'],
    equipment: 'cable',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Stand between cables, slight forward lean, soft elbows. Bring handles together in a hugging arc; control the stretch on the way back.',
    benefits: 'Constant tension isolates chest fibers and improves mind-muscle connection.',
    tutorialQuery: 'cable chest fly form',
  }),
  ex({
    id: 'ex_pushup',
    name: 'Push-ups',
    muscleGroup: 'chest',
    defaultSets: 3,
    defaultReps: 15,
    primaryMuscles: ['Pectorals', 'Triceps'],
    secondaryMuscles: ['Core', 'Front Delts'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    movement: 'compound',
    description:
      'Hands shoulder-width, body in a straight line from head to heels. Lower chest near floor, push back up without sagging hips.',
    benefits: 'Accessible anywhere; builds pushing endurance and core stability.',
    tutorialQuery: 'push up proper form tutorial',
  }),
  ex({
    id: 'ex_dips',
    name: 'Chest Dips',
    muscleGroup: 'chest',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Lower Chest', 'Triceps'],
    secondaryMuscles: ['Front Delts'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Lean slightly forward on parallel bars. Lower until upper arms are parallel to the floor, then drive up without swinging.',
    benefits: 'Excellent bodyweight compound for chest and triceps development.',
    tutorialQuery: 'chest dips form tutorial',
  }),

  ex({
    id: 'ex_deadlift',
    name: 'Deadlift',
    muscleGroup: 'back',
    defaultSets: 4,
    defaultReps: 5,
    primaryMuscles: ['Erector Spinae', 'Glutes', 'Hamstrings'],
    secondaryMuscles: ['Lats', 'Traps', 'Forearms'],
    equipment: 'barbell',
    difficulty: 'advanced',
    movement: 'compound',
    description:
      'Feet hip-width, bar over mid-foot. Hinge at hips, flat back, brace core. Drive through the floor and lock out hips and knees together.',
    benefits: 'Full-body strength builder; reinforces posterior chain and grip.',
    tutorialQuery: 'conventional deadlift form tutorial',
  }),
  ex({
    id: 'ex_pullup',
    name: 'Pull-ups',
    muscleGroup: 'back',
    defaultSets: 3,
    defaultReps: 8,
    primaryMuscles: ['Lats', 'Biceps'],
    secondaryMuscles: ['Rear Delts', 'Core'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Overhand grip, hang with shoulders engaged. Pull chest toward the bar, squeeze lats at the top, lower with control.',
    benefits: 'Top-tier lat builder and functional upper-body strength test.',
    tutorialQuery: 'pull up form tutorial',
  }),
  ex({
    id: 'ex_chinup',
    name: 'Chin-ups',
    muscleGroup: 'back',
    defaultSets: 3,
    defaultReps: 8,
    primaryMuscles: ['Lats', 'Biceps'],
    secondaryMuscles: ['Rear Delts'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Underhand grip, shoulder-width. Pull until chin clears the bar; avoid kipping. Lower fully to a dead hang.',
    benefits: 'Emphasizes biceps while still building a wide back.',
    tutorialQuery: 'chin up form tutorial',
  }),
  ex({
    id: 'ex_barbell_row',
    name: 'Barbell Row',
    muscleGroup: 'back',
    defaultSets: 4,
    defaultReps: 8,
    primaryMuscles: ['Lats', 'Rhomboids', 'Traps'],
    secondaryMuscles: ['Biceps', 'Rear Delts'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Hinge forward ~45°, flat back. Row bar to lower ribs, elbows close to body. Lower without rounding the spine.',
    benefits: 'Heavy rowing builds thickness in the mid-back and lats.',
    tutorialQuery: 'barbell row form tutorial',
  }),
  ex({
    id: 'ex_lat_pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'back',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Lats'],
    secondaryMuscles: ['Biceps', 'Rear Delts'],
    equipment: 'machine',
    difficulty: 'beginner',
    movement: 'compound',
    description:
      'Sit tall, grip slightly wider than shoulders. Pull bar to upper chest, squeeze lats, return slowly without leaning back excessively.',
    benefits: 'Scalable lat work for all levels; great pull-day anchor.',
    tutorialQuery: 'lat pulldown form tutorial',
  }),
  ex({
    id: 'ex_seated_row',
    name: 'Seated Cable Row',
    muscleGroup: 'back',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Rhomboids', 'Lats', 'Traps'],
    secondaryMuscles: ['Biceps', 'Rear Delts'],
    equipment: 'cable',
    difficulty: 'beginner',
    movement: 'compound',
    description:
      'Sit upright, feet braced. Pull handle to lower ribs, squeeze shoulder blades, extend arms without rounding forward.',
    benefits: 'Controlled rowing for mid-back density and posture.',
    tutorialQuery: 'seated cable row tutorial',
  }),

  ex({
    id: 'ex_ohp',
    name: 'Overhead Press',
    muscleGroup: 'shoulders',
    defaultSets: 4,
    defaultReps: 8,
    primaryMuscles: ['Front Delts', 'Side Delts'],
    secondaryMuscles: ['Triceps', 'Upper Traps'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Bar at collarbone, glutes and core tight. Press straight overhead; head moves through once bar passes. Lower under control.',
    benefits: 'Primary overhead strength move for capped shoulders.',
    tutorialQuery: 'overhead press barbell tutorial',
  }),
  ex({
    id: 'ex_arnold_press',
    name: 'Arnold Press',
    muscleGroup: 'shoulders',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Front Delts', 'Side Delts'],
    secondaryMuscles: ['Triceps'],
    equipment: 'dumbbell',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Start palms facing you at chin height. Rotate palms forward as you press overhead; reverse on the way down.',
    benefits: 'Hits all three delt heads through a full range of motion.',
    tutorialQuery: 'arnold press dumbbell tutorial',
  }),
  ex({
    id: 'ex_lateral_raise',
    name: 'Lateral Raises',
    muscleGroup: 'shoulders',
    defaultSets: 3,
    defaultReps: 12,
    primaryMuscles: ['Side Delts'],
    secondaryMuscles: ['Traps'],
    equipment: 'dumbbell',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Soft elbows, raise dumbbells to shoulder height leading with elbows. Pause briefly, lower slowly without swinging.',
    benefits: 'Creates shoulder width and balanced upper-body aesthetics.',
    tutorialQuery: 'lateral raise form tutorial',
  }),
  ex({
    id: 'ex_face_pull',
    name: 'Face Pulls',
    muscleGroup: 'shoulders',
    defaultSets: 3,
    defaultReps: 15,
    primaryMuscles: ['Rear Delts', 'Rotator Cuff'],
    secondaryMuscles: ['Traps', 'Rhomboids'],
    equipment: 'cable',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Rope at face height. Pull toward forehead, externally rotate at end range. Squeeze rear delts and upper back.',
    benefits: 'Essential for shoulder health and posture on push-heavy programs.',
    tutorialQuery: 'face pull cable tutorial',
  }),
  ex({
    id: 'ex_rear_delt_fly',
    name: 'Rear Delt Fly',
    muscleGroup: 'shoulders',
    defaultSets: 3,
    defaultReps: 12,
    primaryMuscles: ['Rear Delts'],
    secondaryMuscles: ['Rhomboids', 'Traps'],
    equipment: 'dumbbell',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Hinge forward, slight bend in elbows. Raise dumbbells out to the sides until upper arms align with torso.',
    benefits: 'Balances pressing volume with rear-delt development.',
    tutorialQuery: 'rear delt fly dumbbell tutorial',
  }),

  ex({
    id: 'ex_curl',
    name: 'Barbell Curl',
    muscleGroup: 'arms',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Biceps'],
    secondaryMuscles: ['Forearms'],
    equipment: 'barbell',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Stand tall, elbows pinned to sides. Curl bar up without swinging hips; lower slowly to full extension.',
    benefits: 'Classic biceps mass builder with progressive overload.',
    tutorialQuery: 'barbell curl form tutorial',
  }),
  ex({
    id: 'ex_preacher_curl',
    name: 'Preacher Curl',
    muscleGroup: 'arms',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Biceps'],
    secondaryMuscles: ['Forearms'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    movement: 'isolation',
    description:
      'Arms on preacher pad, triceps resting. Curl weight up, squeeze at top, lower until arms nearly straight.',
    benefits: 'Eliminates momentum for strict biceps peak work.',
    tutorialQuery: 'preacher curl tutorial',
  }),
  ex({
    id: 'ex_hammer_curl',
    name: 'Hammer Curls',
    muscleGroup: 'arms',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Brachialis', 'Biceps'],
    secondaryMuscles: ['Forearms'],
    equipment: 'dumbbell',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Neutral grip (palms facing each other). Curl dumbbells without rotating wrists; keep elbows stable.',
    benefits: 'Thickens arms and improves grip for pulling movements.',
    tutorialQuery: 'hammer curl form tutorial',
  }),
  ex({
    id: 'ex_tricep_push',
    name: 'Tricep Pushdown',
    muscleGroup: 'arms',
    defaultSets: 3,
    defaultReps: 12,
    primaryMuscles: ['Triceps'],
    equipment: 'cable',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Elbows at sides, push bar or rope down to full extension. Keep upper arms fixed; control the return.',
    benefits: 'Isolates triceps for stronger lockout on presses.',
    tutorialQuery: 'tricep pushdown cable tutorial',
  }),
  ex({
    id: 'ex_skullcrusher',
    name: 'Skull Crushers',
    muscleGroup: 'arms',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Triceps'],
    secondaryMuscles: ['Forearms'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    movement: 'isolation',
    description:
      'Lie on bench, arms vertical. Bend elbows to lower bar toward forehead; extend without flaring elbows.',
    benefits: 'Long-head triceps emphasis for arm size and press strength.',
    tutorialQuery: 'skull crusher ez bar tutorial',
  }),

  ex({
    id: 'ex_squat',
    name: 'Barbell Squat',
    muscleGroup: 'legs',
    defaultSets: 4,
    defaultReps: 6,
    primaryMuscles: ['Quads', 'Glutes'],
    secondaryMuscles: ['Hamstrings', 'Core'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Bar on upper back, feet shoulder-width. Sit hips back and down to at least parallel; drive up through mid-foot.',
    benefits: 'King of leg exercises for strength, size, and hormonal response.',
    tutorialQuery: 'barbell squat form tutorial',
  }),
  ex({
    id: 'ex_front_squat',
    name: 'Front Squat',
    muscleGroup: 'legs',
    defaultSets: 3,
    defaultReps: 8,
    primaryMuscles: ['Quads', 'Core'],
    secondaryMuscles: ['Glutes', 'Upper Back'],
    equipment: 'barbell',
    difficulty: 'advanced',
    movement: 'compound',
    description:
      'Bar in front rack, elbows high. Squat upright keeping torso vertical; depth to parallel or below.',
    benefits: 'Quad-dominant squat with less spinal load than back squat.',
    tutorialQuery: 'front squat form tutorial',
  }),
  ex({
    id: 'ex_rdl',
    name: 'Romanian Deadlift',
    muscleGroup: 'legs',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Hamstrings', 'Glutes'],
    secondaryMuscles: ['Erector Spinae'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Soft knees, hinge at hips pushing them back. Lower bar along legs until hamstrings stretch; drive hips forward.',
    benefits: 'Builds hamstrings and glutes for athletic power and injury resilience.',
    tutorialQuery: 'romanian deadlift tutorial',
  }),
  ex({
    id: 'ex_leg_press',
    name: 'Leg Press',
    muscleGroup: 'legs',
    defaultSets: 3,
    defaultReps: 12,
    primaryMuscles: ['Quads', 'Glutes'],
    secondaryMuscles: ['Hamstrings'],
    equipment: 'machine',
    difficulty: 'beginner',
    movement: 'compound',
    description:
      'Feet mid-platform, back flat. Lower sled until knees ~90°, press without locking knees harshly at top.',
    benefits: 'High-volume leg work with reduced balance demands.',
    tutorialQuery: 'leg press form tutorial',
  }),
  ex({
    id: 'ex_leg_curl',
    name: 'Leg Curl',
    muscleGroup: 'legs',
    defaultSets: 3,
    defaultReps: 12,
    primaryMuscles: ['Hamstrings'],
    equipment: 'machine',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Lie or sit on machine, pad on lower calves. Curl heels toward glutes, squeeze hamstrings, return slowly.',
    benefits: 'Direct hamstring isolation balances quad-dominant leg days.',
    tutorialQuery: 'leg curl machine tutorial',
  }),
  ex({
    id: 'ex_leg_extension',
    name: 'Leg Extension',
    muscleGroup: 'legs',
    defaultSets: 3,
    defaultReps: 12,
    primaryMuscles: ['Quads'],
    equipment: 'machine',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Pad on shins, back against seat. Extend legs to straight, pause at top, lower without dropping weight.',
    benefits: 'Pre-exhaust or finish quads with controlled isolation.',
    tutorialQuery: 'leg extension form tutorial',
  }),
  ex({
    id: 'ex_lunge',
    name: 'Walking Lunges',
    muscleGroup: 'legs',
    defaultSets: 3,
    defaultReps: 12,
    primaryMuscles: ['Quads', 'Glutes'],
    secondaryMuscles: ['Hamstrings', 'Core'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    movement: 'compound',
    description:
      'Step forward, lower back knee toward floor. Torso upright, push through front heel to next step.',
    benefits: 'Unilateral leg work fixes imbalances and improves stability.',
    tutorialQuery: 'walking lunge form tutorial',
  }),
  ex({
    id: 'ex_bulgarian_split',
    name: 'Bulgarian Split Squat',
    muscleGroup: 'legs',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Quads', 'Glutes'],
    secondaryMuscles: ['Hamstrings', 'Core'],
    equipment: 'dumbbell',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Rear foot elevated on bench. Lower until front thigh parallel; drive up through front heel.',
    benefits: 'Intense unilateral quad and glute builder.',
    tutorialQuery: 'bulgarian split squat tutorial',
  }),
  ex({
    id: 'ex_hip_thrust',
    name: 'Hip Thrust',
    muscleGroup: 'legs',
    defaultSets: 3,
    defaultReps: 10,
    primaryMuscles: ['Glutes'],
    secondaryMuscles: ['Hamstrings', 'Core'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Upper back on bench, bar over hips. Drive hips up until torso parallel to floor; squeeze glutes at top.',
    benefits: 'Maximum glute activation for strength and aesthetics.',
    tutorialQuery: 'barbell hip thrust tutorial',
  }),
  ex({
    id: 'ex_calf_raise',
    name: 'Calf Raises',
    muscleGroup: 'legs',
    defaultSets: 4,
    defaultReps: 15,
    primaryMuscles: ['Calves'],
    equipment: 'machine',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Balls of feet on edge, full stretch at bottom. Rise to maximum height, pause, lower slowly.',
    benefits: 'Completes leg development with dedicated calf volume.',
    tutorialQuery: 'standing calf raise tutorial',
  }),

  ex({
    id: 'ex_plank',
    name: 'Plank',
    muscleGroup: 'core',
    defaultSets: 3,
    defaultReps: 1,
    repLabel: 'minutes',
    hideWeight: true,
    primaryMuscles: ['Rectus Abdominis', 'Transverse Abdominis'],
    secondaryMuscles: ['Obliques', 'Shoulders'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Forearms and toes on floor, body straight. Brace core, avoid sagging hips or piking up.',
    benefits: 'Foundational core stability for all compound lifts.',
    tutorialQuery: 'plank exercise form tutorial',
  }),
  ex({
    id: 'ex_crunch',
    name: 'Cable Crunch',
    muscleGroup: 'core',
    defaultSets: 3,
    defaultReps: 15,
    primaryMuscles: ['Rectus Abdominis'],
    secondaryMuscles: ['Obliques'],
    equipment: 'cable',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Kneel facing cable, rope behind head. Crunch down bringing elbows toward knees; control the return.',
    benefits: 'Loadable ab flexion for visible core development.',
    tutorialQuery: 'cable crunch tutorial',
  }),
  ex({
    id: 'ex_hanging_leg',
    name: 'Hanging Leg Raises',
    muscleGroup: 'core',
    defaultSets: 3,
    defaultReps: 12,
    primaryMuscles: ['Lower Abs', 'Hip Flexors'],
    secondaryMuscles: ['Obliques', 'Lats'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    movement: 'isolation',
    description:
      'Hang from bar, minimize swinging. Raise legs to parallel or higher; lower with control.',
    benefits: 'Advanced core move targeting lower abdominals.',
    tutorialQuery: 'hanging leg raise tutorial',
  }),
  ex({
    id: 'ex_russian_twist',
    name: 'Russian Twist',
    muscleGroup: 'core',
    defaultSets: 3,
    defaultReps: 20,
    primaryMuscles: ['Obliques'],
    secondaryMuscles: ['Rectus Abdominis'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    movement: 'isolation',
    description:
      'Seated, lean back slightly, feet lifted or planted. Rotate torso side to side; keep chest up.',
    benefits: 'Rotational core strength for athletic movement.',
    tutorialQuery: 'russian twist form tutorial',
  }),
  ex({
    id: 'ex_mountain_climber',
    name: 'Mountain Climbers',
    muscleGroup: 'core',
    defaultSets: 3,
    defaultReps: 30,
    primaryMuscles: ['Core', 'Hip Flexors'],
    secondaryMuscles: ['Shoulders', 'Quads'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    movement: 'compound',
    description:
      'High plank position. Drive knees toward chest alternately at a steady pace; hips level.',
    benefits: 'Cardio and core combo for conditioning finishers.',
    tutorialQuery: 'mountain climber exercise tutorial',
  }),

  ex({
    id: 'ex_treadmill',
    name: 'Treadmill Run',
    muscleGroup: 'cardio',
    defaultSets: 1,
    defaultReps: 20,
    primaryMuscles: ['Cardiovascular System', 'Quads', 'Calves'],
    equipment: 'cardio',
    difficulty: 'beginner',
    movement: 'compound',
    description:
      'Warm up 3–5 min easy pace. Maintain steady effort for target duration; cool down 3 min walk.',
    benefits: 'Improves heart health, recovery, and calorie expenditure.',
    tutorialQuery: 'treadmill running form tips',
  }),
  ex({
    id: 'ex_bike',
    name: 'Stationary Bike',
    muscleGroup: 'cardio',
    defaultSets: 1,
    defaultReps: 15,
    primaryMuscles: ['Cardiovascular System', 'Quads'],
    secondaryMuscles: ['Hamstrings', 'Glutes'],
    equipment: 'cardio',
    difficulty: 'beginner',
    movement: 'compound',
    description:
      'Adjust seat height so knee slightly bent at bottom. Steady cadence or intervals for prescribed time.',
    benefits: 'Low-impact cardio ideal for recovery days.',
    tutorialQuery: 'stationary bike workout tutorial',
  }),
  ex({
    id: 'ex_rower',
    name: 'Rowing Machine',
    muscleGroup: 'cardio',
    defaultSets: 1,
    defaultReps: 15,
    primaryMuscles: ['Cardiovascular System', 'Back', 'Legs'],
    secondaryMuscles: ['Core', 'Arms'],
    equipment: 'cardio',
    difficulty: 'intermediate',
    movement: 'compound',
    description:
      'Drive with legs first, lean back slightly, then pull handle to chest. Return in reverse order.',
    benefits: 'Full-body cardio with minimal joint stress.',
    tutorialQuery: 'rowing machine form tutorial',
  }),
  ex({
    id: 'ex_jump_rope',
    name: 'Jump Rope',
    muscleGroup: 'cardio',
    defaultSets: 3,
    defaultReps: 60,
    primaryMuscles: ['Cardiovascular System', 'Calves'],
    secondaryMuscles: ['Shoulders', 'Core'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    movement: 'compound',
    description:
      'Light on balls of feet, small jumps. Keep elbows in, rotate wrists to turn rope.',
    benefits: 'Portable conditioning that sharpens coordination and footwork.',
    tutorialQuery: 'jump rope workout tutorial',
  }),
];

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'chest',
  'back',
  'shoulders',
  'arms',
  'legs',
  'core',
  'cardio',
];

export const EQUIPMENT_OPTIONS: ExerciseEquipment[] = [
  'barbell',
  'dumbbell',
  'machine',
  'cable',
  'bodyweight',
  'cardio',
];

export const DIFFICULTY_OPTIONS: ExerciseDifficulty[] = ['beginner', 'intermediate', 'advanced'];

export const EQUIPMENT_LABELS: Record<ExerciseEquipment, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  machine: 'Machine',
  cable: 'Cable',
  bodyweight: 'Bodyweight',
  cardio: 'Cardio',
};

export const DIFFICULTY_LABELS: Record<ExerciseDifficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export function getExerciseById(id: string): ExerciseTemplate | undefined {
  return EXERCISE_LIBRARY.find((e) => e.id === id);
}

export function getExercisesByMuscle(muscle: MuscleGroup): ExerciseTemplate[] {
  return EXERCISE_LIBRARY.filter((e) => e.muscleGroup === muscle);
}

export function searchExercises(query: string): ExerciseTemplate[] {
  const q = query.toLowerCase().trim();
  if (!q) return EXERCISE_LIBRARY;
  return EXERCISE_LIBRARY.filter(
    (e) =>
      e.name.toLowerCase().includes(q) ||
      e.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
      e.description.toLowerCase().includes(q)
  );
}

export function filterExercises(options: {
  query?: string;
  muscle?: MuscleGroup | null;
  equipment?: ExerciseEquipment | null;
  difficulty?: ExerciseDifficulty | null;
}): ExerciseTemplate[] {
  let list = searchExercises(options.query ?? '');
  if (options.muscle) list = list.filter((e) => e.muscleGroup === options.muscle);
  if (options.equipment) list = list.filter((e) => e.equipment === options.equipment);
  if (options.difficulty) list = list.filter((e) => e.difficulty === options.difficulty);
  return list;
}
