import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeProvider';
import {
  BODY_GOAL_GROUPS,
  FOCUS_AREA_OPTIONS,
  DEFAULT_BODY_GOALS,
  DEFAULT_FOCUS_AREAS,
} from '@/src/features/profile/bodyGoals';
import type { BodyGoal, FocusArea } from '@/src/features/profile/bodyGoals';
import { PersonalizePlanInput } from '@/src/ai/buildWorkoutPlanPrompt';
import { recommendBodyTargets } from '@/src/features/profile/recommendTargets';
import {
  DAYS_PER_WEEK_OPTIONS,
  FitnessGoal,
  GOAL_LABELS,
  RECOMMENDED_DAYS_PER_WEEK,
  SPLIT_LABELS,
  UserProfile,
  WorkoutSplit,
} from '@/src/features/profile/types';
import { useAuth } from '@/src/features/auth/AuthContext';

const FOCUS_OPTIONS = FOCUS_AREA_OPTIONS;

interface DeepPersonalizeSheetProps {
  visible: boolean;
  profile: UserProfile | null;
  onClose: () => void;
  onGenerate: (input: PersonalizePlanInput) => Promise<{ summary: string; usedAi: boolean } | null>;
  onManualPick?: () => void;
}

export function DeepPersonalizeSheet({
  visible,
  profile,
  onClose,
  onGenerate,
  onManualPick,
}: DeepPersonalizeSheetProps) {
  const { colors, spacing, typography, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const { isGuest, isSignedIn } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);
  const [bodyGoals, setBodyGoals] = useState<BodyGoal[]>([...DEFAULT_BODY_GOALS]);
  const [daysPerWeek, setDaysPerWeek] = useState<UserProfile['workoutPreferences']['daysPerWeek']>(4);
  const [goal, setGoal] = useState<FitnessGoal>('maintain');
  const [split, setSplit] = useState<WorkoutSplit>('auto');
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>([...DEFAULT_FOCUS_AREAS]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultSummary, setResultSummary] = useState<string | null>(null);
  const [usedAi, setUsedAi] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetPreview, setTargetPreview] = useState<string | null>(null);

  const wasVisibleRef = useRef(false);

  useEffect(() => {
    if (!visible) {
      wasVisibleRef.current = false;
      return;
    }
    if (!profile) return;
    if (wasVisibleRef.current) return;
    wasVisibleRef.current = true;

    setStep(1);
    setBodyGoals(profile.bodyGoals?.length ? [...profile.bodyGoals] : [...DEFAULT_BODY_GOALS]);
    setDaysPerWeek(profile.workoutPreferences.daysPerWeek);
    setGoal(profile.goal);
    setSplit(profile.workoutPreferences.split);
    setFocusAreas(profile.focusAreas?.length ? [...profile.focusAreas] : [...DEFAULT_FOCUS_AREAS]);
    setNotes('');
    setResultSummary(null);
    setTargetPreview(null);
    setUsedAi(false);
    setError(null);
  }, [visible, profile]);

  const toggleBodyGoal = (id: BodyGoal) => {
    setBodyGoals((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((g) => g !== id) : prev) : [...prev, id]
    );
  };

  const toggleFocus = (id: FocusArea) => {
    setFocusAreas((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const handleGenerate = async () => {
    if (!profile) return;
    setLoading(true);
    setError(null);
    setResultSummary(null);
    setTargetPreview(null);
    try {
      const input: PersonalizePlanInput = {
        bodyGoals,
        daysPerWeek,
        goal,
        split,
        focusAreas,
        notes: notes.trim() || undefined,
      };
      const result = await onGenerate(input);
      if (result) {
        setResultSummary(result.summary);
        setUsedAi(result.usedAi);
        const rec = recommendBodyTargets(profile, { goal, bodyGoals, daysPerWeek, notes: notes.trim() || undefined });
        setTargetPreview(`${profile.weightKg} kg → ${rec.targetWeightKg} kg · ${rec.programWeeks} weeks`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not build your plan.');
    } finally {
      setLoading(false);
    }
  };

  const closeSheet = () => {
    if (loading) return;
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeSheet}>
      <View style={[styles.screen, { backgroundColor: colors.cream, paddingTop: insets.top }]}>
        <View style={[styles.header, { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.label, { color: colors.clay }]}>DEEP PERSONALIZE</Text>
            <Text style={[typography.h2, { color: colors.ink }]}>
              {step === 1 ? 'Your body goals' : 'Program setup'}
            </Text>
            <StepIndicator step={step} />
          </View>
          <Pressable onPress={closeSheet} hitSlop={8} disabled={loading}>
            <Ionicons name="close" size={28} color={colors.ink} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + spacing.xxl }}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 ? (
            <>
              <Text style={[typography.body, { color: colors.inkMuted, lineHeight: 22, marginBottom: spacing.md }]}>
                What do you want your body to achieve? Pick everything that matters to you.
              </Text>
              <View style={{ gap: spacing.md }}>
                {BODY_GOAL_GROUPS.map((group) => (
                  <View key={group.title}>
                    <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.sm }]}>
                      {group.title}
                    </Text>
                    <View style={styles.wrapRow}>
                      {group.goals.map((g) => (
                        <Chip
                          key={g.id}
                          label={g.label}
                          active={bodyGoals.includes(g.id)}
                          onPress={() => toggleBodyGoal(g.id)}
                          wide
                        />
                      ))}
                    </View>
                  </View>
                ))}
              </View>
              <Button
                title="Continue"
                onPress={() => setStep(2)}
                style={{ marginTop: spacing.xl }}
                disabled={bodyGoals.length === 0}
              />
            </>
          ) : (
            <>
              <Pressable onPress={() => setStep(1)} style={{ marginBottom: spacing.sm }}>
                <Text style={[typography.bodyBold, { color: colors.clay }]}>← Back to body goals</Text>
              </Pressable>

              {isGuest && (
                <View style={[styles.banner, { backgroundColor: colors.creamDark, borderRadius: radii.md, borderColor: colors.glassBorder }]}>
                  <Ionicons name="sparkles-outline" size={16} color={colors.clay} />
                  <Text style={[typography.caption, { color: colors.inkMuted, flex: 1, marginLeft: 8 }]}>
                    Sign in for AI-generated plans. Guest mode uses smart rule-based plans.
                  </Text>
                </View>
              )}

              {isSignedIn && (
                <View style={[styles.banner, { backgroundColor: colors.clayGlow, borderRadius: radii.md, borderColor: colors.clayLight }]}>
                  <Ionicons name="sparkles" size={16} color={colors.clay} />
                  <Text style={[typography.caption, { color: colors.ink, flex: 1, marginLeft: 8 }]}>
                    AI coach active — tailored to your goals via secure cloud AI.
                  </Text>
                </View>
              )}

              <SectionLabel label="Training days per week" />
              <View style={styles.wrapRow}>
                {DAYS_PER_WEEK_OPTIONS.map((d) => (
                  <DayChip
                    key={d}
                    days={d}
                    active={daysPerWeek === d}
                    recommended={RECOMMENDED_DAYS_PER_WEEK.includes(d)}
                    onPress={() => setDaysPerWeek(d)}
                  />
                ))}
              </View>

              <SectionLabel label="Primary goal" />
              <View style={styles.wrapRow}>
                {(Object.keys(GOAL_LABELS) as FitnessGoal[]).map((g) => (
                  <Chip key={g} label={GOAL_LABELS[g]} active={goal === g} onPress={() => setGoal(g)} wide />
                ))}
              </View>

              <SectionLabel label="Split style" />
              <View style={styles.wrapRow}>
                {(Object.keys(SPLIT_LABELS) as WorkoutSplit[]).map((s) => (
                  <Chip key={s} label={SPLIT_LABELS[s]} active={split === s} onPress={() => setSplit(s)} wide />
                ))}
              </View>

              <SectionLabel label="Focus areas (pick any)" />
              <View style={styles.wrapRow}>
                {FOCUS_OPTIONS.map((f) => (
                  <Chip
                    key={f.id}
                    label={f.label}
                    active={focusAreas.includes(f.id)}
                    onPress={() => toggleFocus(f.id)}
                    wide
                  />
                ))}
              </View>

              <View style={[styles.aiBanner, { backgroundColor: colors.clayGlow, borderRadius: radii.md, borderColor: colors.clayLight, marginBottom: spacing.sm }]}>
                <Ionicons name="sparkles" size={16} color={colors.clay} />
                <Text style={[typography.caption, { color: colors.ink, flex: 1, marginLeft: 8, lineHeight: 18 }]}>
                  AI will recommend your target weight and program length when you generate — based on cut, bulk, or your body goals.
                </Text>
              </View>

              <SectionLabel label="Anything else? (optional)" />
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. bad left knee, prefer dumbbells, want more cardio…"
                placeholderTextColor={colors.inkLight}
                multiline
                style={{
                  ...typography.body,
                  color: colors.ink,
                  backgroundColor: colors.white,
                  borderRadius: radii.md,
                  padding: spacing.md,
                  borderWidth: 1,
                  borderColor: colors.glassBorder,
                  minHeight: 88,
                  textAlignVertical: 'top',
                }}
              />

              {error && (
                <Text style={[typography.caption, { color: colors.error, marginTop: spacing.sm }]}>{error}</Text>
              )}

              {resultSummary && (
                <View style={[styles.resultBox, { backgroundColor: colors.white, borderRadius: radii.md, borderColor: colors.glassBorder }]}>
                  <Text style={[typography.label, { color: colors.clay }]}>
                    {usedAi ? 'AI PLAN READY' : 'PLAN READY'}
                  </Text>
                  <Text style={[typography.body, { color: colors.ink, marginTop: spacing.xs, lineHeight: 22 }]}>
                    {resultSummary}
                  </Text>
                  {targetPreview ? (
                    <Text style={[typography.caption, { color: colors.clay, marginTop: spacing.sm, fontWeight: '600' }]}>
                      AI target: {targetPreview}
                    </Text>
                  ) : null}
                </View>
              )}

              <Button
                title={loading ? 'Building your plan…' : resultSummary ? 'Regenerate plan' : 'Generate my plan'}
                onPress={handleGenerate}
                loading={loading}
                style={{ marginTop: spacing.lg }}
              />

              {resultSummary && (
                <Button title="Done" onPress={closeSheet} variant="outline" style={{ marginTop: spacing.sm }} />
              )}

              {onManualPick && (
                <Pressable onPress={onManualPick} style={{ marginTop: spacing.lg, alignItems: 'center' }}>
                  <Text style={[typography.bodyBold, { color: colors.clay }]}>
                    Or pick exercises manually →
                  </Text>
                </Pressable>
              )}

              {loading && (
                <View style={{ alignItems: 'center', marginTop: spacing.md }}>
                  <ActivityIndicator color={colors.clay} />
                </View>
              )}
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

function SectionLabel({ label }: { label: string }) {
  const { colors, typography, spacing } = useTheme();
  return (
    <Text style={[typography.label, { color: colors.inkMuted, marginTop: spacing.md, marginBottom: spacing.sm }]}>
      {label}
    </Text>
  );
}

function StepIndicator({ step }: { step: 1 | 2 }) {
  const { colors, typography, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
      <Text style={[typography.caption, { color: step === 1 ? colors.clay : colors.inkMuted, fontWeight: '600' }]}>
        1 Body goals
      </Text>
      <Text style={[typography.caption, { color: colors.inkLight }]}>→</Text>
      <Text style={[typography.caption, { color: step === 2 ? colors.clay : colors.inkMuted, fontWeight: '600' }]}>
        2 Program setup
      </Text>
    </View>
  );
}

function Chip({
  label,
  active,
  onPress,
  wide,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  wide?: boolean;
}) {
  const { colors, spacing, typography, radii } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexShrink: 0,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radii.full,
        backgroundColor: active ? colors.clay : colors.white,
        borderWidth: 1,
        borderColor: active ? colors.clay : colors.glassBorder,
        ...(wide ? { marginBottom: spacing.xs } : {}),
      }}
    >
      <Text style={[typography.caption, { color: active ? colors.white : colors.ink, fontWeight: '600' }]}>
        {label}
      </Text>
    </Pressable>
  );
}

function DayChip({
  days,
  active,
  recommended,
  onPress,
}: {
  days: number;
  active: boolean;
  recommended: boolean;
  onPress: () => void;
}) {
  const { colors, spacing, typography, radii } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexShrink: 0,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radii.md,
        backgroundColor: active ? colors.clay : colors.white,
        borderWidth: 1,
        borderColor: active ? colors.clay : recommended ? colors.clayLight : colors.glassBorder,
        alignItems: 'center',
        minWidth: 44,
      }}
    >
      <Text style={[typography.bodyBold, { color: active ? colors.white : colors.ink }]}>{days}</Text>
      {recommended && (
        <Text style={[typography.caption, { color: active ? colors.white : colors.clay, fontSize: 9, marginTop: 2 }]}>
          Recommended
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'flex-start' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  aiBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  resultBox: { marginTop: 16, padding: 16, borderWidth: 1 },
});
