import { useCallback, useEffect, useState } from 'react';
import { useRepositories } from '@/src/storage/RepositoriesContext';
import { useAuth } from '@/src/features/auth/AuthContext';
import { UserProfile } from '@/src/features/profile/types';
import { ExerciseTemplate } from '@/src/data/exercises';
import { generateWeeklyPlan, isScheduleEmpty, applyTemplateToDay } from './planGenerator';
import { PersonalizePlanInput } from '@/src/ai/buildWorkoutPlanPrompt';
import { buildPersonalizedWeeklyPlan } from './personalizedPlan';
import {
  getNutritionNotificationPrefs,
  rescheduleNutritionNotifications,
  schedulePreWorkoutForToday,
} from '@/src/features/nutrition/notificationSchedule';
import { getTodayDateKey } from '@/src/features/nutrition/mealLogTypes';
import {
  getExerciseWeightLog,
  setExerciseWeightInLog,
  syncExerciseWeightsFromCloud,
  commitSessionWeightsWithProgression,
} from '@/src/services/exerciseWeightLog';
import {
  DayWorkout,
  WeeklySchedule,
  createDefaultSchedule,
  createWorkoutExercise,
  getTodayIndex,
  isDayFullyComplete,
} from './types';
import { applyWeekRollover } from './weekRollover';

export function useWorkouts(profile: UserProfile | null) {
  const repositories = useRepositories();
  const { isSignedIn } = useAuth();
  const [schedule, setSchedule] = useState<WeeklySchedule>(createDefaultSchedule());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [saved] = await Promise.all([
        repositories.workouts.getSchedule(),
        syncExerciseWeightsFromCloud().catch(() => null),
      ]);
      if (cancelled) return;
      const rolled = applyWeekRollover(saved);
      if (rolled.weekKey !== saved.weekKey) {
        await repositories.workouts.saveSchedule(rolled);
      }
      setSchedule(rolled);
      setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [repositories, isSignedIn]);

  useEffect(() => {
    if (isLoading || !profile) return;
    const today = schedule.days[getTodayIndex()];
    (async () => {
      const prefs = await getNutritionNotificationPrefs();
      const log = await repositories.nutritionLog.getDailyLog(getTodayDateKey());
      await rescheduleNutritionNotifications(prefs, profile, today, log);
      await schedulePreWorkoutForToday(today);
    })();
  }, [isLoading, profile, schedule, repositories]);

  const persist = useCallback(
    async (updated: WeeklySchedule) => {
      const withWeek: WeeklySchedule = {
        ...updated,
        weekKey: updated.weekKey ?? applyWeekRollover(updated).weekKey,
      };
      setSchedule(withWeek);
      await repositories.workouts.saveSchedule(withWeek);
    },
    [repositories]
  );

  const generatePlan = useCallback(
    async (userProfile?: UserProfile | null) => {
      const p = userProfile ?? profile;
      if (!p) return;
      const weightLog = await getExerciseWeightLog();
      const plan = generateWeeklyPlan(p, Date.now(), weightLog);
      await persist(plan);
      return plan;
    },
    [profile, persist]
  );

  const updateDay = useCallback(
    async (dayIndex: number, updater: (day: DayWorkout) => DayWorkout) => {
      const updated: WeeklySchedule = {
        days: schedule.days.map((day) =>
          day.dayIndex === dayIndex ? updater(day) : day
        ),
      };
      await persist(updated);
    },
    [schedule, persist]
  );

  const addExercise = useCallback(
    async (dayIndex: number, template: ExerciseTemplate) => {
      const experienceLevel = profile?.workoutPreferences.experienceLevel ?? 'intermediate';
      const weightLog = await getExerciseWeightLog();
      await updateDay(dayIndex, (day) => ({
        ...day,
        completed: false,
        exercises: [
          ...day.exercises,
          createWorkoutExercise(template, { experienceLevel, weightLog }),
        ],
      }));
    },
    [updateDay, profile]
  );

  const removeExercise = useCallback(
    async (dayIndex: number, exerciseId: string) => {
      await updateDay(dayIndex, (day) => ({
        ...day,
        exercises: day.exercises.filter((e) => e.id !== exerciseId),
        completed: false,
      }));
    },
    [updateDay]
  );

  const toggleExerciseComplete = useCallback(
    async (dayIndex: number, exerciseId: string) => {
      const day = schedule.days[dayIndex];
      const exercise = day?.exercises.find((e) => e.id === exerciseId);
      if (day?.sessionLocked && exercise?.completed) return;

      await updateDay(dayIndex, (d) => {
        const exercises = d.exercises.map((e) =>
          e.id === exerciseId ? { ...e, completed: !e.completed } : e
        );
        return {
          ...d,
          exercises,
          completed: isDayFullyComplete({ ...d, exercises }),
        };
      });
    },
    [schedule, updateDay]
  );

  const updateExercise = useCallback(
    async (
      dayIndex: number,
      exerciseId: string,
      updates: Partial<Pick<WorkoutExercise, 'sets' | 'reps' | 'weightKg'>>
    ) => {
      if (updates.weightKg != null) {
        const row = schedule.days[dayIndex]?.exercises.find((e) => e.id === exerciseId);
        if (row) await setExerciseWeightInLog(row.exerciseId, updates.weightKg);
      }
      await updateDay(dayIndex, (day) => ({
        ...day,
        exercises: day.exercises.map((e) =>
          e.id === exerciseId ? { ...e, ...updates } : e
        ),
      }));
    },
    [schedule, updateDay]
  );

  const setDayTitle = useCallback(
    async (dayIndex: number, title: string) => {
      await updateDay(dayIndex, (day) => ({ ...day, title }));
    },
    [updateDay]
  );

  const applyTemplate = useCallback(
    async (dayIndex: number, templateId: import('./types').WorkoutTemplateId) => {
      if (!profile) return;
      const weightLog = await getExerciseWeightLog();
      const updated = applyTemplateToDay(
        schedule,
        dayIndex,
        templateId,
        profile,
        Date.now(),
        weightLog
      );
      await persist(updated);
    },
    [profile, schedule, persist]
  );

  const personalizePlan = useCallback(
    async (input: PersonalizePlanInput) => {
      if (!profile) return null;
      const mergedProfile: UserProfile = {
        ...profile,
        goal: input.goal,
        bodyGoals: input.bodyGoals,
        focusAreas: input.focusAreas,
        workoutPreferences: {
          ...profile.workoutPreferences,
          daysPerWeek: input.daysPerWeek,
          split: input.split,
        },
      };
      const result = await buildPersonalizedWeeklyPlan(mergedProfile, input, {
        useAi: true,
        isSignedIn,
      });
      await persist(result.schedule);
      return result;
    },
    [profile, persist, isSignedIn]
  );

  const completeDayExercises = useCallback(
    async (dayIndex: number) => {
      const day = schedule.days[dayIndex];
      let weightUpdates: Record<string, number> = {};
      if (day?.exercises.length) {
        weightUpdates = await commitSessionWeightsWithProgression(
          day.exercises.map((e) => ({ exerciseId: e.exerciseId, weightKg: e.weightKg }))
        );
      }

      await updateDay(dayIndex, (d) => ({
        ...d,
        exercises: d.exercises.map((e) => ({
          ...e,
          completed: true,
          weightKg: weightUpdates[e.exerciseId] ?? e.weightKg,
        })),
        completed: d.exercises.length > 0,
        sessionLocked: d.exercises.length > 0,
      }));
    },
    [schedule, updateDay]
  );

  const todayWorkout = schedule.days[getTodayIndex()];

  return {
    schedule,
    isLoading,
    isEmpty: isScheduleEmpty(schedule),
    todayWorkout,
    todayIndex: getTodayIndex(),
    generatePlan,
    applyTemplate,
    personalizePlan,
    completeDayExercises,
    addExercise,
    removeExercise,
    toggleExerciseComplete,
    updateExercise,
    setDayTitle,
  };
}

type WorkoutExercise = import('./types').WorkoutExercise;
