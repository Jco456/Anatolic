import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeProvider';
import { BODY_GOAL_GROUPS, DEFAULT_BODY_GOALS } from '@/src/features/profile/bodyGoals';
import type { BodyGoal } from '@/src/features/profile/bodyGoals';
import { recommendBodyTargets } from '@/src/features/profile/recommendTargets';
import { FitnessGoal, GOAL_LABELS, UserProfile } from '@/src/features/profile/types';

interface GoalTargetsSheetProps {
  visible: boolean;
  profile: UserProfile | null;
  onClose: () => void;
  onSave: (data: {
    targetWeightKg: number;
    programWeeks: number;
    targetSkeletalMuscleMassKg?: number;
    aiTargetSummary?: string;
    initialWeightKg?: number;
    goal?: FitnessGoal;
    bodyGoals?: BodyGoal[];
  }) => Promise<void>;
}

export function GoalTargetsSheet({ visible, profile, onClose, onSave }: GoalTargetsSheetProps) {
  const { colors, spacing, typography, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const [goal, setGoal] = useState<FitnessGoal>('maintain');
  const [bodyGoals, setBodyGoals] = useState<BodyGoal[]>([...DEFAULT_BODY_GOALS]);
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<ReturnType<typeof recommendBodyTargets> | null>(null);

  useEffect(() => {
    if (!visible || !profile) return;
    setGoal(profile.goal);
    setBodyGoals(profile.bodyGoals?.length ? [...profile.bodyGoals] : [...DEFAULT_BODY_GOALS]);
    setRecommendation(null);
  }, [visible, profile]);

  const runRecommendation = () => {
    if (!profile) return;
    setRecommendation(
      recommendBodyTargets(profile, {
        goal,
        bodyGoals,
        daysPerWeek: profile.workoutPreferences.daysPerWeek,
      })
    );
  };

  const toggleBodyGoal = (id: BodyGoal) => {
    setBodyGoals((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((g) => g !== id) : prev) : [...prev, id]
    );
    setRecommendation(null);
  };

  const handleApply = async () => {
    if (!profile || !recommendation) return;
    setLoading(true);
    try {
      await onSave({
        goal,
        bodyGoals,
        targetWeightKg: recommendation.targetWeightKg,
        programWeeks: recommendation.programWeeks,
        targetSkeletalMuscleMassKg: recommendation.targetSkeletalMuscleMassKg,
        aiTargetSummary: `${recommendation.summary} ${recommendation.rationale}`,
        initialWeightKg: profile.initialWeightKg ?? profile.weightKg,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.sheet, { backgroundColor: colors.cream, paddingTop: insets.top + spacing.sm }]}>
        <View style={[styles.header, { paddingHorizontal: spacing.lg }]}>
          <View>
            <Text style={[typography.label, { color: colors.clay }]}>AI GOAL COACH</Text>
            <Text style={[typography.h2, { color: colors.ink }]}>Your targets</Text>
          </View>
          <Pressable onPress={onClose} hitSlop={8}>
            <Ionicons name="close" size={28} color={colors.ink} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}>
          <Text style={[typography.body, { color: colors.inkMuted, lineHeight: 22, marginBottom: spacing.md }]}>
            Tell us your direction — AI recommends a realistic weight target and timeline. No manual starting stats
            needed.
          </Text>

          {profile && (
            <View style={[styles.currentBox, { backgroundColor: colors.white, borderRadius: radii.md, borderColor: colors.glassBorder, padding: spacing.md }]}>
              <Text style={[typography.caption, { color: colors.inkMuted }]}>You are now</Text>
              <Text style={[typography.h3, { color: colors.ink }]}>{profile.weightKg} kg</Text>
            </View>
          )}

          <Text style={[typography.label, { color: colors.inkMuted, marginTop: spacing.md, marginBottom: spacing.sm }]}>
            Primary direction
          </Text>
          <View style={styles.chipRow}>
            {(Object.keys(GOAL_LABELS) as FitnessGoal[]).map((g) => (
              <Chip key={g} label={GOAL_LABELS[g]} active={goal === g} onPress={() => { setGoal(g); setRecommendation(null); }} />
            ))}
          </View>

          <Text style={[typography.label, { color: colors.inkMuted, marginTop: spacing.md, marginBottom: spacing.sm }]}>
            Body goals
          </Text>
          {BODY_GOAL_GROUPS.map((group) => (
            <View key={group.title} style={{ marginBottom: spacing.sm }}>
              <Text style={[typography.caption, { color: colors.inkLight, marginBottom: 6 }]}>{group.title}</Text>
              <View style={styles.chipRow}>
                {group.goals.map((g) => (
                  <Chip
                    key={g.id}
                    label={g.label}
                    active={bodyGoals.includes(g.id)}
                    onPress={() => toggleBodyGoal(g.id)}
                  />
                ))}
              </View>
            </View>
          ))}

          <Button
            title={recommendation ? 'Refresh recommendation' : 'Get AI recommendation'}
            onPress={runRecommendation}
            style={{ marginTop: spacing.md }}
          />

          {recommendation && (
            <View style={[styles.resultCard, { backgroundColor: colors.white, borderRadius: radii.lg, borderColor: colors.clayLight, marginTop: spacing.md }]}>
              <View style={styles.resultHeader}>
                <Ionicons name="sparkles" size={18} color={colors.clay} />
                <Text style={[typography.label, { color: colors.clay }]}>AI RECOMMENDED</Text>
              </View>
              <Text style={[typography.h3, { color: colors.ink, marginTop: spacing.sm }]}>
                {profile?.weightKg} kg → {recommendation.targetWeightKg} kg
              </Text>
              <Text style={[typography.body, { color: colors.ink, marginTop: spacing.sm, lineHeight: 22 }]}>
                {recommendation.summary}
              </Text>
              <Text style={[typography.caption, { color: colors.inkMuted, marginTop: spacing.sm, lineHeight: 18 }]}>
                {recommendation.rationale}
              </Text>
              <View style={[styles.metaRow, { marginTop: spacing.md }]}>
                <MetaPill label={`${recommendation.programWeeks} weeks`} />
                {recommendation.targetSkeletalMuscleMassKg != null && (
                  <MetaPill label={`~${recommendation.targetSkeletalMuscleMassKg} kg muscle`} />
                )}
              </View>
            </View>
          )}

          <Button
            title="Apply targets"
            onPress={handleApply}
            loading={loading}
            disabled={!recommendation}
            style={{ marginTop: spacing.lg }}
          />
        </ScrollView>
      </View>
    </Modal>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { colors, typography, radii, spacing } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: spacing.sm,
        paddingVertical: 6,
        borderRadius: radii.full,
        backgroundColor: active ? colors.clay : colors.white,
        borderWidth: 1,
        borderColor: active ? colors.clay : colors.glassBorder,
      }}
    >
      <Text style={[typography.caption, { color: active ? colors.white : colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

function MetaPill({ label }: { label: string }) {
  const { colors, typography, radii } = useTheme();
  return (
    <View style={{ backgroundColor: colors.cream, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.full }}>
      <Text style={[typography.caption, { color: colors.inkMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  resultCard: {
    padding: 16,
    borderWidth: 1,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  currentBox: {
    borderWidth: 1,
    alignItems: 'center',
  },
});
