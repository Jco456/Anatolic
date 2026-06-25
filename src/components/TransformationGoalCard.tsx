import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/theme/ThemeProvider';
import { BODY_GOAL_LABELS } from '@/src/features/profile/bodyGoals';
import { getGoalHeadline, getWeightProgress } from '@/src/features/profile/goalProgress';
import { UserProfile } from '@/src/features/profile/types';

interface TransformationGoalCardProps {
  profile: UserProfile;
  sessionsRemaining: number;
  onEditGoals: () => void;
  onPersonalize: () => void;
}

export function TransformationGoalCard({
  profile,
  sessionsRemaining,
  onEditGoals,
  onPersonalize,
}: TransformationGoalCardProps) {
  const { colors, spacing, typography, radii } = useTheme();
  const weightProgress = getWeightProgress(profile);
  const headline = getGoalHeadline(profile);
  const primaryGoal = profile.bodyGoals?.[0];
  const goalLabel = primaryGoal ? BODY_GOAL_LABELS[primaryGoal] : null;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.white,
          borderRadius: radii.lg,
          borderColor: colors.glassBorder,
          padding: spacing.md,
          marginBottom: spacing.lg,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[typography.label, { color: colors.clay }]}>YOUR GOAL</Text>
          <Text style={[typography.h3, { color: colors.ink, marginTop: 4 }]}>{headline}</Text>
          {goalLabel ? (
            <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 2 }]}>{goalLabel}</Text>
          ) : null}
        </View>
        <Pressable onPress={onEditGoals} hitSlop={8}>
          <Ionicons name="sparkles-outline" size={22} color={colors.clay} />
        </Pressable>
      </View>

      {weightProgress ? (
        <View style={{ marginTop: spacing.md }}>
          <View style={styles.weightRow}>
            <Text style={[typography.bodyBold, { color: colors.ink }]}>{weightProgress.current} kg</Text>
            <Ionicons name="arrow-forward" size={14} color={colors.clay} />
            <Text style={[typography.bodyBold, { color: colors.clay }]}>{weightProgress.target} kg</Text>
            <Text style={[typography.caption, { color: colors.inkMuted }]}>AI target</Text>
          </View>
          <View style={[styles.track, { backgroundColor: colors.creamDark, borderRadius: radii.sm, marginTop: 8 }]}>
            <View
              style={[
                styles.fill,
                {
                  backgroundColor: colors.clay,
                  width: `${weightProgress.percent}%`,
                  borderRadius: radii.sm,
                },
              ]}
            />
          </View>
          <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 6 }]}>
            {Math.round(weightProgress.percent)}% of the way · {weightProgress.remainingKg.toFixed(1)} kg to go
          </Text>
        </View>
      ) : (
        <Pressable onPress={onEditGoals} style={{ marginTop: spacing.sm }}>
          <Text style={[typography.caption, { color: colors.clay }]}>
            Tap ✨ for an AI-recommended target (cut, gain, or recomp)
          </Text>
        </Pressable>
      )}

      {profile.aiTargetSummary ? (
        <Text style={[typography.caption, { color: colors.inkMuted, marginTop: spacing.sm, lineHeight: 18 }]}>
          {profile.aiTargetSummary}
        </Text>
      ) : null}

      <View style={[styles.statsRow, { marginTop: spacing.md }]}>
        <View style={[styles.statBox, { backgroundColor: colors.cream, borderRadius: radii.md }]}>
          <Text style={[typography.caption, { color: colors.inkMuted }]}>Sessions left</Text>
          <Text style={[typography.bodyBold, { color: colors.ink }]}>{sessionsRemaining}</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.cream, borderRadius: radii.md }]}>
          <Text style={[typography.caption, { color: colors.inkMuted }]}>Program</Text>
          <Text style={[typography.bodyBold, { color: colors.ink }]}>
            {profile.programWeeks ?? 12} wks
          </Text>
        </View>
      </View>

      <Pressable onPress={onPersonalize} style={[styles.personalizeBtn, { marginTop: spacing.md }]}>
        <Ionicons name="sparkles" size={16} color={colors.clay} />
        <Text style={[typography.caption, { color: colors.clay, fontWeight: '600' }]}>
          Deep personalize plan →
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start' },
  weightRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: { height: 8, overflow: 'hidden' },
  fill: { height: '100%' },
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: { flex: 1, padding: 10, alignItems: 'center' },
  personalizeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
