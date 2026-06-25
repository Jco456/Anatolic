import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/src/theme/ThemeProvider';

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  style?: ViewStyle;
  borderRadius?: number;
}

export function Skeleton({ width = '100%', height = 16, style, borderRadius }: SkeletonProps) {
  const { colors, radii } = useTheme();
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.75, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: borderRadius ?? radii.sm,
          backgroundColor: colors.creamDark,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function HomeSkeleton() {
  const { spacing, radii } = useTheme();

  return (
    <View style={{ gap: spacing.lg }}>
      <Skeleton height={48} width="70%" />
      <View style={[styles.card, { borderRadius: radii.lg, padding: spacing.lg, gap: spacing.sm }]}>
        <Skeleton height={14} width="40%" />
        <Skeleton height={28} width="60%" />
        <Skeleton height={12} width="50%" />
        <Skeleton height={6} width="100%" style={{ marginTop: spacing.sm }} />
      </View>
      <View style={[styles.card, { borderRadius: radii.lg, padding: spacing.lg, gap: spacing.md }]}>
        <Skeleton height={20} width="45%" />
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          <Skeleton height={72} width={72} borderRadius={36} />
          <Skeleton height={72} width={72} borderRadius={36} />
          <Skeleton height={72} width={72} borderRadius={36} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
});
