import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Button } from '@/src/components/Button';
import { ExercisePoseImage } from '@/src/components/ExercisePoseImage';
import { MuscleDiagram } from '@/src/components/MuscleDiagram';
import { WeightStepper } from '@/src/components/WeightStepper';
import {
  AnimatedProgressBar,
  SessionCompleteOverlay,
  SetCompleteFlash,
} from '@/src/components/WorkoutSessionEffects';
import { useTheme } from '@/src/theme/ThemeProvider';
import { useProfile } from '@/src/features/profile/ProfileContext';
import { useWorkouts } from '@/src/features/workouts/useWorkouts';
import { useWorkoutSessionContext } from '@/src/features/workouts/WorkoutSessionContext';
import { getExerciseById } from '@/src/data/exercises';
import {
  WorkoutDuration,
  WorkoutMode,
} from '@/src/features/workouts/types';
import {
  formatRemaining,
  formatSetLabel,
  getCurrentExerciseIndex,
  getNextExerciseForSession,
  getSessionRemainingSec,
  getSupersetPartner,
} from '@/src/features/workouts/sessionEngine';
import { schedulePostWorkoutReminder } from '@/src/features/nutrition/notificationSchedule';
import { getTodayDateKey } from '@/src/features/nutrition/mealLogTypes';
import { useRepositories } from '@/src/storage/RepositoriesContext';

export default function WorkoutSessionScreen() {
  const { colors, spacing, typography, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useProfile();
  const repositories = useRepositories();
  const { schedule, isLoading: scheduleLoading, completeDayExercises, toggleExerciseComplete, updateExercise } =
    useWorkouts(profile);
  const {
    session,
    isLoading: sessionLoading,
    ensureSessionForDay,
    pauseSession,
    resumeSession,
    endSession,
    advanceSet,
  } = useWorkoutSessionContext();

  const params = useLocalSearchParams<{
    dayIndex: string;
    durationMin?: string;
    mode?: string;
    forceNew?: string;
  }>();
  const dayIndex = parseInt(params.dayIndex ?? '0', 10);
  const day = schedule.days[dayIndex];
  const exercises = day?.exercises ?? [];

  const durationMin = (parseInt(params.durationMin ?? '45', 10) || 45) as WorkoutDuration;
  const mode = (params.mode ?? 'standard') as WorkoutMode;
  const forceNew = params.forceNew === '1';

  const [starting, setStarting] = useState(true);
  const [setFlashTrigger, setSetFlashTrigger] = useState(0);
  const [showComplete, setShowComplete] = useState(false);
  const [ending, setEnding] = useState(false);
  const initKeyRef = useRef<string | null>(null);
  const screenOpacity = useSharedValue(1);

  useEffect(() => {
    if (scheduleLoading || sessionLoading) return;
    if (!day || exercises.length === 0) {
      setStarting(false);
      return;
    }

    const initKey = `${dayIndex}-${forceNew}-${durationMin}-${mode}-${exercises.length}`;
    if (initKeyRef.current === initKey) return;
    initKeyRef.current = initKey;

    let cancelled = false;
    setStarting(true);

    ensureSessionForDay(dayIndex, day, { forceNew, durationMin, mode })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setStarting(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    scheduleLoading,
    sessionLoading,
    dayIndex,
    forceNew,
    durationMin,
    mode,
    exercises.length,
    ensureSessionForDay,
  ]);

  const activeSession = session?.dayIndex === dayIndex && session.isActive ? session : null;
  const currentIndex = activeSession ? getCurrentExerciseIndex(activeSession) : 0;
  const current = exercises[currentIndex];
  const next = activeSession ? getNextExerciseForSession(activeSession, exercises) : null;
  const supersetPartner = activeSession ? getSupersetPartner(activeSession, exercises) : null;
  const template = current ? getExerciseById(current.exerciseId) : undefined;

  const remainingSec = activeSession
    ? getSessionRemainingSec(activeSession, exercises)
    : durationMin * 60;
  const progress = activeSession
    ? Math.min(1, activeSession.elapsedSec / (activeSession.durationMin * 60))
    : 0;

  const screenFadeStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
  }));

  const finishWorkout = async () => {
    await completeDayExercises(dayIndex);
    if (profile) {
      const dailyLog = await repositories.nutritionLog.getDailyLog(getTodayDateKey());
      await schedulePostWorkoutReminder(profile, dailyLog);
    }
    await endSession();
    router.replace({
      pathname: '/workout/recovery',
      params: {
        dayTitle: day.title,
        exerciseCount: String(exercises.length),
        countSession: '1',
        dayIndex: String(dayIndex),
        durationMin: String(activeSession?.durationMin ?? durationMin),
        mode: activeSession?.mode ?? 'standard',
      },
    });
  };

  const handleCompleteSet = async () => {
    if (!activeSession || !day || !current) return;

    const isLastSet = activeSession.currentSet >= current.sets;
    const isLastExercise =
      activeSession.mode !== 'superset' &&
      activeSession.currentExerciseIndex >= exercises.length - 1 &&
      isLastSet;

    await Haptics.impactAsync(
      isLastSet && (isLastExercise || activeSession.mode === 'superset')
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light
    );
    setSetFlashTrigger((n) => n + 1);

    if (isLastSet && !current.completed) {
      await toggleExerciseComplete(dayIndex, current.id);
    }

    const nextSession = await advanceSet(exercises, day);
    if (nextSession && !nextSession.isActive) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowComplete(true);
      setTimeout(() => finishWorkout(), 2200);
    }
  };

  const handleEnd = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setEnding(true);
    screenOpacity.value = withTiming(0.6, { duration: 220 });
    setTimeout(async () => {
      await endSession();
      router.back();
    }, 280);
  };

  if (scheduleLoading || sessionLoading) {
    return (
      <ScreenContainer>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.clay} />
          <Text style={[typography.body, { color: colors.inkMuted, marginTop: spacing.md }]}>
            Loading workout…
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!day || exercises.length === 0) {
    return (
      <ScreenContainer>
        <View style={styles.centered}>
          <Text style={[typography.body, { color: colors.inkMuted }]}>No workout found.</Text>
          <Button title="Back" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
        </View>
      </ScreenContainer>
    );
  }

  if (starting || !activeSession) {
    return (
      <ScreenContainer>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.clay} />
          <Text style={[typography.body, { color: colors.inkMuted, marginTop: spacing.md }]}>
            Starting session…
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <Animated.View
      style={[
        styles.screen,
        screenFadeStyle,
        { backgroundColor: colors.cream, paddingTop: insets.top },
      ]}
    >
      <View style={[styles.topBar, { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={8} disabled={ending}>
          <Ionicons name="chevron-down" size={28} color={colors.ink} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[typography.label, { color: colors.clay }]}>LIVE WORKOUT</Text>
          <Text style={[typography.bodyBold, { color: colors.ink }]}>{day.title}</Text>
        </View>
        <Pressable onPress={handleEnd} hitSlop={8} disabled={ending}>
          <Text style={[typography.bodyBold, { color: colors.error }]}>End</Text>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: spacing.lg, marginBottom: spacing.md }}>
        <View style={[styles.timerRow, { backgroundColor: colors.white, borderRadius: radii.lg, padding: spacing.md }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.caption, { color: colors.inkMuted }]}>Time remaining</Text>
            <Text style={[typography.h1, { color: colors.clay }]}>{formatRemaining(remainingSec)}</Text>
            <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 2 }]}>
              {activeSession.mode === 'superset' ? 'Superset · no rest between pair' : 'Standard'} · {activeSession.durationMin} min
            </Text>
          </View>
          <View style={[styles.ring, { borderColor: colors.clay }]}>
            <Text style={[typography.bodyBold, { color: colors.clay }]}>{Math.round(progress * 100)}%</Text>
          </View>
        </View>
        <AnimatedProgressBar progress={progress} />
      </View>

      {current && (
        <SetCompleteFlash trigger={setFlashTrigger}>
          <View style={{ paddingHorizontal: spacing.lg, flexGrow: 0 }}>
            <Text style={[typography.label, { color: colors.inkMuted }]}>CURRENT</Text>
            <Text style={[typography.h2, { color: colors.ink, marginTop: 4 }]}>{current.name}</Text>
            <Text style={[typography.caption, { color: colors.clay, marginTop: 4 }]}>
              {formatSetLabel(activeSession, current)}
            </Text>
            {activeSession.mode === 'superset' && supersetPartner && (
              <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 2 }]}>
                Superset with: {supersetPartner.name}
              </Text>
            )}

            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
              <ExercisePoseImage
                exerciseId={current.exerciseId}
                style={styles.visualFill}
                primaryMuscles={template?.primaryMuscles}
                secondaryMuscles={template?.secondaryMuscles}
              />
              {template && (
                <MuscleDiagram
                  primaryMuscles={template.primaryMuscles}
                  secondaryMuscles={template.secondaryMuscles}
                  height={120}
                />
              )}
            </View>

            {template?.equipment !== 'bodyweight' && template?.equipment !== 'cardio' && (
              <WeightStepper
                value={current.weightKg}
                onDecrement={() =>
                  updateExercise(dayIndex, current.id, {
                    weightKg: Math.max(0, Math.round((current.weightKg - 2.5) * 10) / 10),
                  })
                }
                onIncrement={() =>
                  updateExercise(dayIndex, current.id, {
                    weightKg: Math.round((current.weightKg + 2.5) * 10) / 10,
                  })
                }
              />
            )}

            {next && (
              <View style={{ marginTop: spacing.lg, padding: spacing.md, backgroundColor: colors.white, borderRadius: radii.md }}>
                <Text style={[typography.label, { color: colors.inkMuted }]}>UP NEXT</Text>
                <Text style={[typography.bodyMedium, { color: colors.ink, marginTop: 4 }]}>{next.name}</Text>
              </View>
            )}
          </View>
        </SetCompleteFlash>
      )}

      <View style={{ flex: 1 }} />

      <View style={{ padding: spacing.lg, paddingBottom: insets.bottom + spacing.md, gap: spacing.sm }}>
        {activeSession.isPaused ? (
          <Button title="Resume" onPress={resumeSession} />
        ) : (
          <Button title="Complete Set" onPress={handleCompleteSet} disabled={showComplete} />
        )}
        <Button
          title={activeSession.isPaused ? 'Paused' : 'Pause'}
          variant="outline"
          onPress={activeSession.isPaused ? resumeSession : pauseSession}
          disabled={showComplete}
        />
      </View>

      <SessionCompleteOverlay
        visible={showComplete}
        exercises={exercises.map((e) => ({ id: e.id, name: e.name }))}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center' },
  timerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  ring: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visualFill: { flex: 1, height: 120, width: '48%' },
});
