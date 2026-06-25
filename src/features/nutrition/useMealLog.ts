import { useCallback, useEffect, useState } from 'react';
import { useRepositories } from '@/src/storage/RepositoriesContext';
import { useProfile } from '@/src/features/profile/ProfileContext';
import { useAuth } from '@/src/features/auth/AuthContext';
import { appendMealToLog, getRemainingMacros } from './dailyNutrition';
import {
  createMealEntry,
  DailyNutritionLog,
  emptyDailyLog,
  getTodayDateKey,
  MealSlot,
  ParsedMealEstimate,
} from './mealLogTypes';
import { parseMealDescription } from '@/src/services/mealParse';
import {
  getNutritionNotificationPrefs,
  rescheduleNutritionNotifications,
} from './notificationSchedule';
import { DayWorkout } from '@/src/features/workouts/types';

export function useMealLog(todayWorkout?: DayWorkout) {
  const repositories = useRepositories();
  const { profile } = useProfile();
  const { isSignedIn } = useAuth();
  const [dailyLog, setDailyLog] = useState<DailyNutritionLog>(emptyDailyLog());
  const [isLoading, setIsLoading] = useState(true);
  const [isParsing, setIsParsing] = useState(false);

  const dateKey = getTodayDateKey();

  const refresh = useCallback(async () => {
    const saved = await repositories.nutritionLog.getDailyLog(dateKey);
    setDailyLog(saved ?? emptyDailyLog(dateKey));
    setIsLoading(false);
  }, [repositories, dateKey]);

  useEffect(() => {
    refresh();
  }, [refresh, isSignedIn]);

  const remaining = getRemainingMacros(profile, dailyLog);

  const parseMeal = useCallback(
    async (description: string, slot: MealSlot): Promise<ParsedMealEstimate> => {
      setIsParsing(true);
      try {
        return await parseMealDescription(description, profile, {
          slot,
          useCloud: isSignedIn,
        });
      } finally {
        setIsParsing(false);
      }
    },
    [profile, isSignedIn]
  );

  const logMeal = useCallback(
    async (
      slot: MealSlot,
      description: string,
      estimate: ParsedMealEstimate,
      source: 'ai' | 'manual' = 'ai'
    ) => {
      const meal = createMealEntry(slot, description, estimate, source);
      const base = dailyLog.meals.length ? dailyLog : emptyDailyLog(dateKey);
      const updated = appendMealToLog(base, meal);
      await repositories.nutritionLog.saveDailyLog(updated);
      setDailyLog(updated);

      const prefs = await getNutritionNotificationPrefs();
      await rescheduleNutritionNotifications(prefs, profile, todayWorkout, updated);
    },
    [dailyLog, dateKey, repositories, profile, todayWorkout]
  );

  const clearToday = useCallback(async () => {
    const cleared = emptyDailyLog(dateKey);
    await repositories.nutritionLog.saveDailyLog(cleared);
    setDailyLog(cleared);
  }, [dateKey, repositories]);

  return {
    dailyLog,
    remaining,
    isLoading,
    isParsing,
    parseMeal,
    logMeal,
    clearToday,
    refresh,
  };
}
