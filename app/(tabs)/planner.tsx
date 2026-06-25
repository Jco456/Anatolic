import { useCallback, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { SectionHeader } from '@/src/components/SectionHeader';
import { ExerciseRow } from '@/src/components/ExerciseRow';
import { EmptyState } from '@/src/components/EmptyState';
import { Button } from '@/src/components/Button';
import { CollapsiblePlannerHeader } from '@/src/components/CollapsiblePlannerHeader';
import { ExercisePoseImage } from '@/src/components/ExercisePoseImage';
import { PlanCustomizeSheet } from '@/src/components/PlanCustomizeSheet';
import { DeepPersonalizeSheet } from '@/src/components/DeepPersonalizeSheet';
import { useTheme } from '@/src/theme/ThemeProvider';
import { useProfile } from '@/src/features/profile/ProfileContext';
import { useWorkouts } from '@/src/features/workouts/useWorkouts';
import { useWorkoutSessionContext } from '@/src/features/workouts/WorkoutSessionContext';
import { PLANNER_ACTION_BAR_HEIGHT, PLANNER_FLOATING_DOCK_MARGIN } from '@/src/constants/layout';
import {
  DIFFICULTY_LABELS,
  DIFFICULTY_OPTIONS,
  EQUIPMENT_LABELS,
  EQUIPMENT_OPTIONS,
  MUSCLE_GROUPS,
  filterExercises,
} from '@/src/data/exercises';
import {
  ExerciseDifficulty,
  ExerciseEquipment,
  MUSCLE_LABELS,
  WorkoutDuration,
  WorkoutMode,
  WorkoutTemplateId,
  getTodayIndex,
} from '@/src/features/workouts/types';
import { suggestModeForDuration } from '@/src/features/workouts/sessionEngine';
import { PersonalizePlanInput } from '@/src/ai/buildWorkoutPlanPrompt';
import { buildPersonalizeProfileUpdate } from '@/src/features/profile/personalizeUpdate';

const PERSONALIZED_MUSCLES = ['chest', 'back', 'legs', 'cardio'] as const;

export default function PlannerScreen() {
  const { colors, spacing, typography, radii, shadows, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, updateUserProfile } = useProfile();
  const {
    schedule,
    isEmpty,
    todayIndex,
    generatePlan,
    applyTemplate,
    personalizePlan,
    addExercise,
    removeExercise,
    toggleExerciseComplete,
    updateExercise,
  } = useWorkouts(profile);
  const { session, setDayContext } = useWorkoutSessionContext();

  const scrollY = useSharedValue(0);
  const [selectedDay, setSelectedDay] = useState(todayIndex);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [showDeepPersonalize, setShowDeepPersonalize] = useState(false);
  const [showStartSheet, setShowStartSheet] = useState(false);
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<string | null>(null);
  const [equipmentFilter, setEquipmentFilter] = useState<ExerciseEquipment | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<ExerciseDifficulty | null>(null);
  const [generating, setGenerating] = useState(false);
  const [durationMin, setDurationMin] = useState<WorkoutDuration>(45);
  const [mode, setMode] = useState<WorkoutMode>('standard');
  const [personalizedMode, setPersonalizedMode] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setSelectedDay(getTodayIndex());
    }, [])
  );

  const day = schedule.days[selectedDay] ?? schedule.days[todayIndex] ?? schedule.days[0];
  const hasActiveSession = session?.isActive && session.dayIndex === selectedDay;
  const sessionComplete = Boolean(day?.sessionLocked);
  const isToday = selectedDay === todayIndex;
  const showStartWorkout = isToday && day.exercises.length > 0 && !sessionComplete;
  const dockCompact = showStartWorkout || (sessionComplete && isToday);

  const filteredExercises = filterExercises({
    query: search,
    muscle: muscleFilter as import('@/src/features/workouts/types').MuscleGroup | null,
    equipment: equipmentFilter,
    difficulty: difficultyFilter,
  });

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  const bottomPad = PLANNER_ACTION_BAR_HEIGHT + PLANNER_FLOATING_DOCK_MARGIN * 2 + spacing.md;

  const handleGenerate = async () => {
    if (!profile) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setGenerating(true);
    try {
      await generatePlan(profile);
    } finally {
      setGenerating(false);
    }
  };

  const handleRefreshWeek = () => {
    Alert.alert(
      'Refresh week?',
      'This replaces your current weekly schedule with a new plan from your profile.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Refresh', style: 'destructive', onPress: handleGenerate },
      ]
    );
  };

  const handleApplyTemplate = async (templateId: WorkoutTemplateId) => {
    await applyTemplate(selectedDay, templateId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const resetLibraryFilters = () => {
    setSearch('');
    setMuscleFilter(null);
    setEquipmentFilter(null);
    setDifficultyFilter(null);
    setPersonalizedMode(false);
  };

  const openStartSheet = () => {
    setDurationMin(45);
    setMode('standard');
    setShowStartSheet(true);
  };

  const handleStartWorkout = () => {
    setShowStartSheet(false);
    setDayContext(day);
    router.push({
      pathname: '/workout/session',
      params: {
        dayIndex: String(selectedDay),
        durationMin: String(durationMin),
        mode,
        forceNew: '1',
      },
    });
  };

  const handleResumeSession = () => {
    setDayContext(day);
    router.push({
      pathname: '/workout/session',
      params: { dayIndex: String(selectedDay) },
    });
  };

  const pickDuration = (d: WorkoutDuration) => {
    setDurationMin(d);
    setMode(suggestModeForDuration(d));
  };

  const handleDeepPersonalize = async (input: PersonalizePlanInput) => {
    if (!profile) return null;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const result = await personalizePlan(input);
    if (result) {
      await updateUserProfile(buildPersonalizeProfileUpdate(profile, input));
    }
    return result ? { summary: result.summary, usedAi: result.usedAi } : null;
  };

  return (
    <ScreenContainer scroll={false} padded={false} tabBarAware>
      {isEmpty ? (
        <>
          <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
            <SectionHeader title="Gym Planner" subtitle="Generate a plan tailored to your goals" />
          </View>
          <View style={{ flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl }}>
            <EmptyState
              icon="🏋️"
              title="No plan yet"
              subtitle="Tell us your preferences and we'll build a weekly program for you"
            />
            <Button title="Generate My Plan" onPress={handleGenerate} loading={generating} style={{ marginTop: spacing.lg }} />
            <Button title="Build Manually" variant="outline" onPress={() => setShowLibrary(true)} style={{ marginTop: spacing.sm }} />
          </View>
        </>
      ) : (
        <View style={styles.flex}>
          {hasActiveSession && (
            <Pressable
              onPress={handleResumeSession}
              style={{
                marginHorizontal: spacing.lg,
                marginTop: spacing.sm,
                padding: spacing.sm,
                backgroundColor: colors.clayGlow,
                borderRadius: radii.md,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text style={[typography.bodyBold, { color: colors.clay }]}>Workout in progress — Resume</Text>
              <Ionicons name="play" size={18} color={colors.clay} />
            </Pressable>
          )}

          <Animated.ScrollView
            style={styles.flex}
            onScroll={scrollHandler}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: bottomPad }}
          >
            <CollapsiblePlannerHeader
              scrollY={scrollY}
              schedule={schedule.days}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
              day={day}
              onCustomize={() => setShowCustomize(true)}
            />

            {day.exercises.length === 0 ? (
              <EmptyState icon="😴" title="Rest day" subtitle="Recovery is part of the program. Enjoy your day off!" />
            ) : (
              <>
                {sessionComplete && isToday && (
                  <View
                    style={[
                      styles.sessionCompleteBanner,
                      {
                        backgroundColor: colors.cream,
                        borderRadius: radii.lg,
                        borderColor: colors.glassBorder,
                        padding: spacing.md,
                        marginBottom: spacing.sm,
                      },
                    ]}
                  >
                    <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                    <View style={{ flex: 1, marginLeft: spacing.sm }}>
                      <Text style={[typography.bodyBold, { color: colors.ink }]}>Session complete</Text>
                      <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 2 }]}>
                        Great work today — all exercises logged.
                      </Text>
                    </View>
                  </View>
                )}
                {day.exercises.map((exercise, index) => (
                  <ExerciseRow
                    key={exercise.id}
                    exercise={exercise}
                    isLast={index === day.exercises.length - 1}
                    sessionLocked={day.sessionLocked}
                    onToggleComplete={() => toggleExerciseComplete(selectedDay, exercise.id)}
                    onRemove={() => removeExercise(selectedDay, exercise.id)}
                    onUpdateSets={(sets) => updateExercise(selectedDay, exercise.id, { sets })}
                    onUpdateReps={(reps) => updateExercise(selectedDay, exercise.id, { reps })}
                    onUpdateWeight={(weightKg) => updateExercise(selectedDay, exercise.id, { weightKg })}
                  />
                ))}
              </>
            )}
          </Animated.ScrollView>

          <View pointerEvents="box-none" style={styles.floatingDockHost}>
            {dockCompact ? (
              <View
                style={[
                  styles.actionRow,
                  {
                    marginHorizontal: spacing.md,
                    bottom: PLANNER_FLOATING_DOCK_MARGIN,
                  },
                ]}
              >
                {showStartWorkout && (
                  <Button
                    title={hasActiveSession ? 'Resume' : 'Start Workout'}
                    onPress={hasActiveSession ? handleResumeSession : openStartSheet}
                    style={{ flex: 1, minHeight: 48, marginRight: spacing.sm }}
                    textStyle={{ fontSize: 15 }}
                  />
                )}
                {sessionComplete && isToday && (
                  <View
                    style={[
                      styles.sessionCompleteBar,
                      {
                        flex: 1,
                        backgroundColor: colors.cream,
                        borderRadius: radii.lg,
                        borderColor: colors.glassBorder,
                        marginRight: spacing.sm,
                      },
                    ]}
                  >
                    <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                    <Text style={[typography.bodyBold, { color: colors.inkMuted, marginLeft: spacing.sm }]}>
                      Completed today
                    </Text>
                  </View>
                )}
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowLibrary(true);
                  }}
                  style={({ pressed }) => [
                    styles.addFab,
                    scheme === 'light' ? shadows.sm : null,
                    {
                      backgroundColor: pressed ? colors.clayLight : colors.clay,
                      borderColor: colors.clay,
                      borderRadius: radii.md,
                      transform: [{ scale: pressed ? 0.94 : 1 }],
                    },
                  ]}
                >
                  <Ionicons name="add" size={26} color={colors.white} />
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowLibrary(true);
                }}
                style={({ pressed }) => [
                  styles.addFab,
                  scheme === 'light' ? shadows.md : shadows.sm,
                  {
                    position: 'absolute',
                    right: spacing.md,
                    bottom: PLANNER_FLOATING_DOCK_MARGIN,
                    backgroundColor: pressed ? colors.clayLight : colors.clay,
                    borderColor: colors.clay,
                    borderRadius: radii.md,
                    transform: [{ scale: pressed ? 0.94 : 1 }],
                  },
                ]}
              >
                <Ionicons name="add" size={26} color={colors.white} />
              </Pressable>
            )}
          </View>
        </View>
      )}

      <PlanCustomizeSheet
        visible={showCustomize}
        onClose={() => setShowCustomize(false)}
        onRefreshWeek={handleRefreshWeek}
        onApplyTemplate={handleApplyTemplate}
        onDeepPersonalize={() => setShowDeepPersonalize(true)}
        onBuildPersonalized={() => {
          setPersonalizedMode(true);
          resetLibraryFilters();
          setShowLibrary(true);
        }}
      />

      <DeepPersonalizeSheet
        visible={showDeepPersonalize}
        profile={profile}
        onClose={() => setShowDeepPersonalize(false)}
        onGenerate={handleDeepPersonalize}
        onManualPick={() => {
          setShowDeepPersonalize(false);
          setPersonalizedMode(true);
          resetLibraryFilters();
          setShowLibrary(true);
        }}
      />

      <Modal visible={showStartSheet && !!day} animationType="slide" transparent onRequestClose={() => setShowStartSheet(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowStartSheet(false)} />
          <View style={[styles.startSheet, { backgroundColor: colors.white, borderRadius: radii.xl }]}>
            <Text style={[typography.h2, { color: colors.ink }]}>Start Workout</Text>
            <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 4 }]}>
              {day?.title} · {day?.exercises.length ?? 0} exercises
            </Text>

            <Text style={[typography.label, { color: colors.inkMuted, marginTop: spacing.lg }]}>Duration</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
              {([30, 45, 60] as WorkoutDuration[]).map((d) => (
                <Pressable
                  key={d}
                  onPress={() => pickDuration(d)}
                  style={{
                    flex: 1,
                    paddingVertical: spacing.sm,
                    borderRadius: radii.md,
                    backgroundColor: durationMin === d ? colors.clay : colors.cream,
                    alignItems: 'center',
                  }}
                >
                  <Text style={[typography.bodyBold, { color: durationMin === d ? colors.white : colors.ink }]}>{d} min</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[typography.label, { color: colors.inkMuted, marginTop: spacing.lg }]}>Mode</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
              {(['standard', 'superset'] as WorkoutMode[]).map((m) => (
                <Pressable
                  key={m}
                  onPress={() => setMode(m)}
                  style={{
                    flex: 1,
                    paddingVertical: spacing.sm,
                    borderRadius: radii.md,
                    backgroundColor: mode === m ? colors.clay : colors.cream,
                    alignItems: 'center',
                  }}
                >
                  <Text style={[typography.caption, { color: mode === m ? colors.white : colors.ink, fontWeight: '600' }]}>
                    {m === 'superset' ? 'Superset' : 'Standard'}
                  </Text>
                </Pressable>
              ))}
            </View>
            {durationMin === 30 && (
              <Text style={[typography.caption, { color: colors.clay, marginTop: spacing.xs }]}>
                Superset mode pairs exercises for faster 30 min sessions
              </Text>
            )}

            <Button title="Start" onPress={handleStartWorkout} style={{ marginTop: spacing.lg }} />
          </View>
        </View>
      </Modal>

      <Modal visible={showLibrary} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => { setShowLibrary(false); resetLibraryFilters(); }}>
        <View style={[styles.modal, { backgroundColor: colors.cream, paddingTop: insets.top }]}>
          <View style={[styles.modalHeader, { padding: spacing.lg }]}>
            <Text style={[typography.h2, { color: colors.ink }]}>
              {personalizedMode ? 'Build Your Day' : 'Exercise Library'}
            </Text>
            <Pressable onPress={() => { setShowLibrary(false); resetLibraryFilters(); }}>
              <Ionicons name="close" size={28} color={colors.ink} />
            </Pressable>
          </View>

          {personalizedMode && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0, marginBottom: spacing.sm }}
              contentContainerStyle={{
                paddingHorizontal: spacing.lg,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.sm,
              }}
            >
              {PERSONALIZED_MUSCLES.map((mg) => {
                const active = muscleFilter === mg;
                return (
                  <Pressable
                    key={mg}
                    onPress={() => setMuscleFilter(active ? null : mg)}
                    style={{
                      flexShrink: 0,
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.sm,
                      borderRadius: radii.full,
                      backgroundColor: active ? colors.clay : colors.white,
                      borderWidth: 1,
                      borderColor: active ? colors.clay : colors.glassBorder,
                    }}
                  >
                    <Text style={[typography.caption, { color: active ? colors.white : colors.ink, flexShrink: 0 }]}>
                      {MUSCLE_LABELS[mg]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          <View style={{ paddingHorizontal: spacing.lg, marginBottom: spacing.md }}>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search exercises..."
              placeholderTextColor={colors.inkLight}
              style={{ ...typography.body, backgroundColor: colors.white, borderRadius: radii.md, padding: spacing.md, borderWidth: 1, borderColor: colors.glassBorder, color: colors.ink }}
            />
          </View>

          <ScrollView
            style={styles.flex}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + spacing.xxl }}
          >
            {filteredExercises.map((template) => (
              <Pressable
                key={template.id}
                onPress={async () => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  await addExercise(selectedDay, template);
                  if (!personalizedMode) {
                    setShowLibrary(false);
                    resetLibraryFilters();
                  }
                }}
                style={[styles.exerciseItem, { borderBottomColor: colors.glassBorder, paddingVertical: spacing.sm }]}
              >
                <ExercisePoseImage exerciseId={template.id} size={52} />
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <Text style={[typography.bodyMedium, { color: colors.ink }]}>{template.name}</Text>
                  <Text style={[typography.caption, { color: colors.inkMuted }]}>
                    {MUSCLE_LABELS[template.muscleGroup]} · {EQUIPMENT_LABELS[template.equipment]}
                  </Text>
                </View>
                <Ionicons name="add-circle-outline" size={22} color={colors.clay} />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  floatingDockHost: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'box-none',
  },
  actionRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sessionCompleteBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  sessionCompleteBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  addFab: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  modal: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  exerciseItem: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  startSheet: { padding: 24, margin: 16, marginBottom: Platform.OS === 'ios' ? 32 : 16 },
});
