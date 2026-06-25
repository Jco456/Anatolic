import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse, Path, Rect } from 'react-native-svg';
import { useTheme } from '@/src/theme/ThemeProvider';
import { BodyView, RegionId, resolveExerciseMuscleMap } from '@/src/data/muscleRegions';

interface MuscleDiagramProps {
  primaryMuscles: string[];
  secondaryMuscles?: string[];
  view?: BodyView;
  height?: number;
  showLabels?: boolean;
}

function regionPath(view: BodyView, regionId: RegionId): string | null {
  const front: Partial<Record<RegionId, string>> = {
    chest: 'M42 38 L58 38 L60 52 L40 52 Z',
    frontDelts: 'M32 36 L42 38 L40 48 L30 46 Z M58 38 L68 36 L70 46 L60 48 Z',
    sideDelts: 'M28 38 L34 36 L36 50 L30 52 Z M66 36 L72 38 L70 52 L64 50 Z',
    biceps: 'M26 50 L34 48 L36 68 L28 70 Z M64 48 L72 50 L70 70 L62 68 Z',
    forearms: 'M24 68 L32 66 L34 82 L26 84 Z M66 66 L74 68 L72 84 L64 82 Z',
    abs: 'M44 54 L56 54 L58 72 L42 72 Z',
    obliques: 'M38 56 L44 54 L42 74 L36 72 Z M56 54 L62 56 L64 72 L58 74 Z',
    quads: 'M38 78 L46 76 L48 108 L36 110 Z M54 76 L62 78 L64 110 L52 108 Z',
    hipFlexors: 'M40 72 L48 74 L46 82 L38 80 Z M52 74 L60 72 L62 80 L54 82 Z',
    cardio: 'M40 40 L60 40 L58 100 L42 100 Z',
  };

  const back: Partial<Record<RegionId, string>> = {
    upperBack: 'M38 34 L62 34 L60 48 L40 48 Z',
    midBack: 'M40 48 L60 48 L58 64 L42 64 Z',
    lats: 'M30 46 L42 48 L40 78 L28 76 Z M58 48 L70 46 L72 76 L60 78 Z',
    traps: 'M44 28 L56 28 L58 40 L42 40 Z',
    rearDelts: 'M28 36 L38 38 L36 50 L26 48 Z M62 38 L72 36 L74 48 L64 50 Z',
    triceps: 'M24 50 L32 48 L34 68 L26 70 Z M68 48 L76 50 L74 70 L66 68 Z',
    hamstrings: 'M36 78 L46 76 L48 108 L34 110 Z M54 76 L64 78 L66 110 L52 108 Z',
    glutes: 'M38 72 L48 70 L50 82 L36 84 Z M52 70 L62 72 L64 84 L50 82 Z',
    calves: 'M36 108 L46 106 L48 118 L34 120 Z M54 106 L64 108 L66 120 L52 118 Z',
  };

  return view === 'front' ? front[regionId] ?? null : back[regionId] ?? null;
}

export function MuscleDiagram({
  primaryMuscles,
  secondaryMuscles,
  view,
  height = 120,
  showLabels = true,
}: MuscleDiagramProps) {
  const { colors, radii, spacing, typography } = useTheme();
  const map = resolveExerciseMuscleMap(primaryMuscles, secondaryMuscles);
  const bodyView = view ?? map.view;
  const allRegions = [...map.primaryRegions, ...map.secondaryRegions];

  return (
    <View style={[styles.wrap, { borderRadius: radii.sm, backgroundColor: colors.creamDark, height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 130">
        <Ellipse cx="50" cy="18" rx="10" ry="12" fill={colors.inkLight} opacity={0.35} />
        <Path
          d="M38 28 Q50 32 62 28 L68 80 Q50 88 32 80 Z"
          fill={colors.inkLight}
          opacity={0.25}
        />
        {allRegions.map((regionId) => {
          const d = regionPath(bodyView, regionId);
          if (!d) return null;
          const isPrimary = map.primaryRegions.includes(regionId);
          return (
            <Path
              key={regionId}
              d={d}
              fill={isPrimary ? colors.clay : colors.clayLight}
              opacity={isPrimary ? 0.85 : 0.45}
            />
          );
        })}
        <Rect x="0" y="0" width="100" height="130" fill="transparent" />
      </Svg>
      {showLabels && map.labels.length > 0 && (
        <View style={[styles.labelRow, { paddingHorizontal: spacing.xs, paddingBottom: spacing.xs }]}>
          {map.labels.slice(0, 3).map((label) => (
            <Text
              key={label}
              style={[typography.caption, { color: colors.clay, fontSize: 9, fontWeight: '700' }]}
              numberOfLines={1}
            >
              {label.toUpperCase()}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    flex: 1,
    justifyContent: 'flex-end',
  },
  labelRow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    justifyContent: 'center',
  },
});
