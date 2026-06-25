import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  WorkoutDuration,
  WorkoutMode,
  WorkoutSession,
} from './types';
import { createSessionId, buildSupersetPairs, advanceSupersetSession } from './sessionEngine';
import {
  cancelWorkoutNotification,
  requestNotificationPermissions,
  updateWorkoutNotification,
} from '@/src/services/workoutNotifications';
import { DayWorkout, WorkoutExercise } from './types';

const SESSION_KEY = '@anatolic/active_session';

export function useWorkoutSession() {
  const [session, setSession] = useState<WorkoutSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionRef = useRef<WorkoutSession | null>(null);
  const dayRef = useRef<DayWorkout | null>(null);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    AsyncStorage.getItem(SESSION_KEY).then((raw) => {
      if (raw) setSession(JSON.parse(raw));
      setIsLoading(false);
    });
  }, []);

  const persist = useCallback(async (next: WorkoutSession | null) => {
    setSession(next);
    sessionRef.current = next;
    if (next) {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } else {
      await AsyncStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    setSession((prev) => {
      if (!prev || prev.isPaused || !prev.isActive) return prev;
      const next = { ...prev, elapsedSec: prev.elapsedSec + 1 };
      sessionRef.current = next;
      AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
      if (dayRef.current && next.elapsedSec % 15 === 0) {
        const exercises = dayRef.current.exercises;
        updateWorkoutNotification(dayRef.current, exercises, next).catch(() => {});
      }
      return next;
    });
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    timerRef.current = setInterval(tick, 1000);
  }, [stopTimer, tick]);

  const startSession = useCallback(
    async (
      dayIndex: number,
      dayTitle: string,
      durationMin: WorkoutDuration,
      mode: WorkoutMode,
      day: DayWorkout,
      options?: { replace?: boolean }
    ) => {
      if (options?.replace) {
        stopTimer();
        await cancelWorkoutNotification();
      }

      await requestNotificationPermissions();
      dayRef.current = day;
      const supersetPairs =
        mode === 'superset' ? buildSupersetPairs(day.exercises) : undefined;
      const firstExerciseIndex =
        mode === 'superset' && supersetPairs?.length
          ? supersetPairs[0][0]
          : 0;

      const next: WorkoutSession = {
        id: createSessionId(),
        dayIndex,
        dayTitle,
        startedAt: new Date().toISOString(),
        durationMin,
        mode,
        currentExerciseIndex: firstExerciseIndex,
        currentSet: 1,
        elapsedSec: 0,
        isPaused: false,
        isActive: true,
        supersetPairs,
        pairIndex: mode === 'superset' ? 0 : undefined,
        slotInPair: mode === 'superset' ? 0 : undefined,
      };
      await persist(next);
      startTimer();
      await updateWorkoutNotification(day, day.exercises, next);
      return next;
    },
    [persist, startTimer, stopTimer]
  );

  const ensureSessionForDay = useCallback(
    async (
      dayIndex: number,
      day: DayWorkout,
      options: {
        forceNew?: boolean;
        durationMin?: WorkoutDuration;
        mode?: WorkoutMode;
      }
    ) => {
      const s = sessionRef.current;
      dayRef.current = day;

      if (s?.dayIndex === dayIndex && s.isActive && !options.forceNew) {
        if (!s.isPaused) {
          startTimer();
        }
        return s;
      }

      return startSession(
        dayIndex,
        day.title,
        options.durationMin ?? 45,
        options.mode ?? 'standard',
        day,
        { replace: true }
      );
    },
    [startSession, startTimer]
  );

  const pauseSession = useCallback(async () => {
    const s = sessionRef.current;
    if (!s) return;
    stopTimer();
    await persist({ ...s, isPaused: true });
    await cancelWorkoutNotification();
  }, [persist, stopTimer]);

  const resumeSession = useCallback(async () => {
    const s = sessionRef.current;
    if (!s) return;
    await persist({ ...s, isPaused: false });
    startTimer();
    if (dayRef.current) {
      await updateWorkoutNotification(dayRef.current, dayRef.current.exercises, { ...s, isPaused: false });
    }
  }, [persist, startTimer]);

  const endSession = useCallback(async () => {
    stopTimer();
    await cancelWorkoutNotification();
    dayRef.current = null;
    await persist(null);
  }, [persist, stopTimer]);

  const advanceSet = useCallback(
    async (exercises: WorkoutExercise[], day: DayWorkout) => {
      const s = sessionRef.current;
      if (!s) return s;
      dayRef.current = day;

      let next: WorkoutSession;
      if (s.mode === 'superset' && s.supersetPairs?.length) {
        next = advanceSupersetSession(s, exercises);
        if (!next.isActive) {
          stopTimer();
          await cancelWorkoutNotification();
        }
      } else {
        const current = exercises[s.currentExerciseIndex];
        if (!current) return s;

        if (s.currentSet < current.sets) {
          next = { ...s, currentSet: s.currentSet + 1 };
        } else if (s.currentExerciseIndex + 1 < exercises.length) {
          next = {
            ...s,
            currentExerciseIndex: s.currentExerciseIndex + 1,
            currentSet: 1,
          };
        } else {
          next = { ...s, isActive: false, isPaused: true };
          stopTimer();
          await cancelWorkoutNotification();
        }
      }

      await persist(next);
      if (next.isActive) {
        await updateWorkoutNotification(day, exercises, next);
      }
      return next;
    },
    [persist, stopTimer]
  );

  const setDayContext = useCallback((day: DayWorkout) => {
    dayRef.current = day;
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      const s = sessionRef.current;
      const day = dayRef.current;
      if (state === 'background' && s?.isActive && !s.isPaused && day) {
        updateWorkoutNotification(day, day.exercises, s).catch(() => {});
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => () => stopTimer(), [stopTimer]);

  return {
    session,
    isLoading,
    startSession,
    ensureSessionForDay,
    pauseSession,
    resumeSession,
    endSession,
    advanceSet,
    setDayContext,
  };
}
