import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/theme/ThemeProvider';

interface SetCompleteFlashProps {
  children: React.ReactNode;
  trigger: number;
}

export function SetCompleteFlash({ children, trigger }: SetCompleteFlashProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (trigger === 0) return;
    scale.value = withSequence(
      withSpring(1.04, { damping: 8, stiffness: 400 }),
      withSpring(1, { damping: 12, stiffness: 300 })
    );
  }, [trigger, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

interface AnimatedProgressBarProps {
  progress: number;
}

export function AnimatedProgressBar({ progress }: AnimatedProgressBarProps) {
  const { colors, radii } = useTheme();
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withSpring(Math.min(1, Math.max(0, progress)) * 100, {
      damping: 18,
      stiffness: 120,
    });
  }, [progress, width]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View style={[styles.progressTrack, { backgroundColor: colors.creamDark, borderRadius: 4 }]}>
      <Animated.View
        style={[
          fillStyle,
          { height: 4, backgroundColor: colors.clay, borderRadius: radii.sm },
        ]}
      />
    </View>
  );
}

interface SessionCompleteOverlayProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  exercises?: { id: string; name: string }[];
}

export function SessionCompleteOverlay({
  visible,
  title = 'Workout complete!',
  subtitle = 'Great work — recovery starts now.',
  exercises = [],
}: SessionCompleteOverlayProps) {
  const { colors, spacing, typography, radii } = useTheme();
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.85);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 280 });
      scale.value = withSpring(1, { damping: 14, stiffness: 180 });
    } else {
      opacity.value = 0;
      scale.value = 0.85;
    }
  }, [visible, opacity, scale]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.overlay,
        overlayStyle,
        { backgroundColor: 'rgba(0,0,0,0.45)' },
      ]}
      pointerEvents="none"
    >
      <Animated.View
        style={[
          styles.card,
          cardStyle,
          {
            backgroundColor: colors.white,
            borderRadius: radii.xl,
            padding: spacing.xl,
          },
        ]}
      >
        <View style={[styles.iconCircle, { backgroundColor: colors.clayGlow }]}>
          <Ionicons name="checkmark-circle" size={56} color={colors.clay} />
        </View>
        <Text style={[typography.h2, { color: colors.ink, marginTop: spacing.md, textAlign: 'center' }]}>
          {title}
        </Text>
        <Text style={[typography.body, { color: colors.inkMuted, marginTop: spacing.xs, textAlign: 'center' }]}>
          {subtitle}
        </Text>
        {exercises.length > 0 && (
          <View style={{ width: '100%', marginTop: spacing.md, gap: 6 }}>
            {exercises.map((exercise) => (
              <View key={exercise.id} style={styles.exerciseRow}>
                <Ionicons name="checkmark-circle" size={18} color={colors.ink} />
                <Text
                  style={[typography.caption, { color: colors.ink, flex: 1, marginLeft: 8 }]}
                  numberOfLines={1}
                >
                  {exercise.name}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  progressTrack: {
    height: 4,
    overflow: 'hidden',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  card: {
    alignItems: 'center',
    maxWidth: 320,
    width: '88%',
    marginHorizontal: 32,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
