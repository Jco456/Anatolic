import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/src/theme/ThemeProvider';

interface GlowCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  glow?: boolean;
  pulse?: boolean;
}

export function GlowCard({ children, style, glow = true, pulse = false }: GlowCardProps) {
  const { colors, radii, spacing, shadows } = useTheme();
  const glowOpacity = useSharedValue(0.4);

  useEffect(() => {
    if (pulse) {
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.75, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.35, { duration: 1200, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      glowOpacity.value = 0.4;
    }
  }, [pulse, glowOpacity]);

  const animatedGlow = useAnimatedStyle(() => ({
    shadowOpacity: glowOpacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.wrapper,
        glow && shadows.glow,
        animatedGlow,
        {
          borderRadius: radii.lg,
          backgroundColor: colors.white,
          borderWidth: 1,
          borderColor: colors.clayGlow,
        },
        style,
      ]}
    >
      <View style={[styles.inner, { padding: spacing.lg }]}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
  },
  inner: {},
});
