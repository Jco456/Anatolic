import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';
import { useTheme } from '@/src/theme/ThemeProvider';
import { ExercisePoseId, getExercisePoseId } from '@/src/data/exercisePoses';
import { resolveExerciseMuscleMap, type RegionId } from '@/src/data/muscleRegions';

export type { ExercisePoseId };
export { EXERCISE_POSE_MAP, getExercisePoseId } from '@/src/data/exercisePoses';

type PoseColors = {
  clay: string;
  ink: string;
  inkLight: string;
  highlight: string;
};

function muscleFill(regionId: RegionId, activeRegions: Set<RegionId>, colors: PoseColors): string {
  return activeRegions.has(regionId) ? colors.highlight : colors.clay;
}

function PoseFigure({
  pose,
  colors,
  primaryMuscles = [],
  secondaryMuscles = [],
}: {
  pose: ExercisePoseId;
  colors: PoseColors;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
}) {
  const map = resolveExerciseMuscleMap(primaryMuscles, secondaryMuscles);
  const primary = new Set(map.primaryRegions);
  const secondary = new Set(map.secondaryRegions);
  const fill = (id: RegionId, secondaryOk = false) =>
    primary.has(id)
      ? muscleFill(id, primary, colors)
      : secondaryOk && secondary.has(id)
        ? colors.highlight
        : colors.clay;

  const head = <Circle cx="50" cy="18" r="7" fill={colors.clay} />;
  const bench = <Rect x="8" y="56" width="84" height="5" rx="2" fill={colors.inkLight} />;

  if (pose === 'seated_row') {
    return (
      <>
        {bench}
        <Rect x="6" y="48" width="8" height="28" rx="2" fill={colors.inkLight} />
        <Circle cx="38" cy="32" r="7" fill={colors.clay} />
        <Path d="M32 38 L28 52 L36 54 L40 42 Z" fill={fill('lats')} />
        <Path d="M40 42 L58 40 L62 48 L44 50 Z" fill={fill('midBack', true)} />
        <Path d="M58 40 L72 44 L68 50 L54 48 Z" fill={fill('biceps', true)} />
        <Line x1="74" y1="30" x2="74" y2="58" stroke={colors.ink} strokeWidth="2" />
        <Line x1="68" y1="46" x2="80" y2="46" stroke={colors.ink} strokeWidth="3" />
        <Path d="M34 54 L30 68 L38 70 L42 56 Z" fill={colors.clay} />
        <Path d="M46 54 L50 68 L58 68 L54 54 Z" fill={colors.clay} />
      </>
    );
  }

  if (pose === 'lat_pulldown') {
    return (
      <>
        <Line x1="20" y1="14" x2="80" y2="14" stroke={colors.ink} strokeWidth="3" />
        <Line x1="50" y1="14" x2="50" y2="28" stroke={colors.ink} strokeWidth="2" />
        {head}
        <Path d="M44 25 L44 48 L40 58 L48 58 L50 48 L52 48 L54 58 L62 58 L58 48 L58 25 Z" fill={colors.clay} />
        <Path d="M38 30 L48 34 L46 50 L36 46 Z" fill={fill('lats')} />
        <Path d="M52 34 L62 30 L64 46 L54 50 Z" fill={fill('lats')} />
        <Line x1="42" y1="32" x2="50" y2="36" stroke={fill('biceps', true)} strokeWidth="4" />
        <Line x1="58" y1="32" x2="50" y2="36" stroke={fill('biceps', true)} strokeWidth="4" />
      </>
    );
  }

  if (pose === 'barbell_row') {
    return (
      <>
        <Line x1="12" y1="62" x2="88" y2="62" stroke={colors.ink} strokeWidth="3" />
        <Circle cx="50" cy="36" r="7" fill={colors.clay} />
        <Path d="M42 43 L38 58 L46 60 L50 48 L54 48 L58 60 L66 58 L62 43 Z" fill={colors.clay} />
        <Path d="M30 48 L42 46 L40 56 L28 54 Z" fill={fill('lats')} />
        <Path d="M58 46 L70 48 L72 56 L60 54 Z" fill={fill('lats')} />
        <Path d="M44 46 L56 46 L56 50 L44 50 Z" fill={fill('midBack', true)} />
        <Line x1="18" y1="50" x2="82" y2="50" stroke={colors.ink} strokeWidth="2" />
      </>
    );
  }

  if (pose === 'bench_press' || pose === 'incline_press') {
    return (
      <>
        {bench}
        <Circle cx="50" cy="38" r="7" fill={colors.clay} />
        <Path d="M42 45 L38 58 L46 60 L50 48 L54 48 L58 60 L66 58 L62 45 Z" fill={colors.clay} />
        <Path d="M28 42 L42 44 L40 52 L26 50 Z" fill={fill('chest')} />
        <Path d="M58 44 L72 42 L74 50 L60 52 Z" fill={fill('chest')} />
        <Line x1="22" y1="40" x2="78" y2="40" stroke={colors.ink} strokeWidth="3" />
      </>
    );
  }

  if (pose === 'squat' || pose === 'front_squat' || pose === 'rdl' || pose === 'lunge' || pose === 'bulgarian_split') {
    return (
      <>
        {head}
        <Path d="M42 25 L42 50 L36 66 L46 68 L48 50 L52 50 L54 68 L64 66 L58 50 L58 25 Z" fill={colors.clay} />
        <Path d="M36 52 L46 50 L48 66 L34 68 Z" fill={fill('quads')} />
        <Path d="M54 50 L64 52 L66 68 L52 66 Z" fill={fill('quads')} />
        <Path d="M40 50 L48 48 L50 58 L42 60 Z" fill={fill('glutes', true)} />
        <Line x1="28" y1="38" x2="72" y2="38" stroke={colors.ink} strokeWidth="3" />
      </>
    );
  }

  if (pose === 'pullup' || pose === 'deadlift') {
    return (
      <>
        <Line x1="25" y1="16" x2="75" y2="16" stroke={colors.ink} strokeWidth="3" />
        <Circle cx="50" cy="30" r="7" fill={colors.clay} />
        <Path d="M44 37 L44 56 L38 66 L48 66 L50 56 L52 56 L54 66 L64 66 L58 56 L58 37 Z" fill={colors.clay} />
        <Path d="M36 36 L48 40 L46 54 L34 50 Z" fill={fill('lats')} />
        <Path d="M52 40 L64 36 L66 50 L54 54 Z" fill={fill('lats')} />
      </>
    );
  }

  if (pose === 'ohp' || pose === 'arnold_press' || pose === 'lateral_raise') {
    return (
      <>
        {head}
        <Path d="M44 25 L44 58 L40 70 L48 70 L50 58 L52 58 L54 70 L62 70 L58 58 L58 25 Z" fill={colors.clay} />
        <Path d="M28 22 L44 28 L42 36 L26 30 Z" fill={fill('frontDelts')} />
        <Path d="M56 28 L72 22 L74 30 L58 36 Z" fill={fill('frontDelts')} />
        <Line x1="32" y1="20" x2="68" y2="20" stroke={colors.ink} strokeWidth="3" />
      </>
    );
  }

  if (pose === 'curl' || pose === 'preacher_curl' || pose === 'hammer_curl') {
    return (
      <>
        {head}
        <Path d="M44 25 L44 58 L40 72 L48 72 L52 58 L56 72 L64 72 L60 58 L60 25 Z" fill={colors.clay} />
        <Path d="M32 40 L40 36 L42 52 L34 56 Z" fill={fill('biceps')} />
        <Path d="M60 36 L68 40 L66 56 L58 52 Z" fill={fill('biceps')} />
        <Line x1="30" y1="48" x2="42" y2="44" stroke={colors.ink} strokeWidth="2" />
        <Line x1="58" y1="44" x2="70" y2="48" stroke={colors.ink} strokeWidth="2" />
      </>
    );
  }

  if (pose === 'leg_press' || pose === 'leg_extension' || pose === 'leg_curl' || pose === 'calf_raise') {
    return (
      <>
        <Rect x="20" y="40" width="60" height="40" rx="4" fill={colors.inkLight} opacity={0.4} />
        {head}
        <Path d="M38 32 L42 48 L36 62 L44 64 L48 48 L52 48 L56 64 L64 62 L58 48 L58 32 Z" fill={colors.clay} />
        <Path d="M34 50 L46 48 L48 66 L36 68 Z" fill={fill('quads')} />
        <Path d="M54 48 L66 50 L68 68 L56 66 Z" fill={fill('quads')} />
      </>
    );
  }

  if (pose === 'hip_thrust') {
    return (
      <>
        {bench}
        <Circle cx="62" cy="40" r="7" fill={colors.clay} />
        <Path d="M20 52 L62 44 L64 52 L22 60 Z" fill={colors.clay} />
        <Ellipse cx="42" cy="54" rx="14" ry="8" fill={fill('glutes')} />
        <Path d="M18 56 L28 58 L26 68 L16 66 Z" fill={colors.clay} />
        <Path d="M64 52 L72 56 L70 66 L62 62 Z" fill={colors.clay} />
      </>
    );
  }

  if (pose === 'plank' || pose === 'cable_crunch' || pose === 'hanging_leg_raise' || pose === 'russian_twist' || pose === 'mountain_climber') {
    return (
      <>
        <Rect x="8" y="64" width="84" height="6" rx="2" fill={colors.inkLight} opacity={0.35} />
        <Circle cx="78" cy="54" r="7" fill={colors.clay} />
        <Path d="M14 62 L78 54 L78 60 L18 68 Z" fill={colors.clay} />
        <Path d="M44 58 L56 56 L58 64 L46 66 Z" fill={fill('abs')} />
      </>
    );
  }

  if (pose === 'face_pull' || pose === 'rear_delt_fly') {
    return (
      <>
        {head}
        <Path d="M44 25 L44 56 L40 68 L48 68 L52 56 L56 68 L64 68 L60 56 L60 25 Z" fill={colors.clay} />
        <Path d="M26 34 L38 36 L36 46 L24 44 Z" fill={fill('rearDelts')} />
        <Path d="M62 36 L74 34 L76 44 L64 46 Z" fill={fill('rearDelts')} />
        <Line x1="50" y1="20" x2="50" y2="32" stroke={colors.ink} strokeWidth="2" />
      </>
    );
  }

  if (pose === 'tricep_pushdown' || pose === 'skullcrusher' || pose === 'dip' || pose === 'pushup') {
    return (
      <>
        {pose === 'pushup' || pose === 'dip' ? (
          <Rect x="8" y="66" width="84" height="4" fill={colors.inkLight} opacity={0.3} />
        ) : null}
        <Circle cx={pose === 'pushup' ? 72 : 50} cy={pose === 'pushup' ? 56 : 28} r="7" fill={colors.clay} />
        <Path
          d={
            pose === 'pushup'
              ? 'M18 64 L72 56 L72 62 L22 70 Z'
              : 'M44 35 L44 58 L40 70 L48 70 L52 58 L56 70 L64 70 L60 58 L60 35 Z'
          }
          fill={colors.clay}
        />
        <Path d="M30 44 L42 40 L44 54 L32 58 Z" fill={fill('triceps')} />
        <Path d="M58 40 L70 44 L68 58 L56 54 Z" fill={fill('triceps')} />
      </>
    );
  }

  return (
    <>
      {head}
      <Path d="M42 25 L42 58 L38 72 L46 72 L48 58 L52 58 L54 72 L62 72 L58 58 L58 25 Z" fill={colors.clay} />
    </>
  );
}

interface ExercisePoseImageProps {
  exerciseId: string;
  size?: number;
  style?: ViewStyle;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
}

export function ExercisePoseImage({
  exerciseId,
  size = 48,
  style,
  primaryMuscles,
  secondaryMuscles,
}: ExercisePoseImageProps) {
  const { colors, radii } = useTheme();
  const pose = getExercisePoseId(exerciseId);
  const width = typeof style === 'object' && style && 'width' in style ? undefined : size;
  const height = typeof style === 'object' && style && 'height' in style ? undefined : size;

  const poseColors: PoseColors = {
    clay: colors.clay,
    ink: colors.ink,
    inkLight: colors.inkLight,
    highlight: colors.clayLight,
  };

  return (
    <View
      style={[
        styles.frame,
        {
          width: width ?? size,
          height: height ?? size,
          borderRadius: radii.sm,
          backgroundColor: colors.creamDark,
        },
        style,
      ]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 100 88">
        <Rect x="0" y="0" width="100" height="88" fill={colors.cream} />
        <PoseFigure
          pose={pose}
          colors={poseColors}
          primaryMuscles={primaryMuscles}
          secondaryMuscles={secondaryMuscles}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
});
