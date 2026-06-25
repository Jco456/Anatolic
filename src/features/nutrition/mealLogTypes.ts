import { MacroTargets } from '@/src/features/profile/types';

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealEntry {
  id: string;
  slot: MealSlot;
  description: string;
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
  loggedAt: string;
  source: 'ai' | 'manual';
}

export interface DailyNutritionLog {
  dateKey: string;
  meals: MealEntry[];
  totals: MacroTargets;
}

export interface ParsedMealEstimate {
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
  summary: string;
  confidence: 'low' | 'medium' | 'high';
}

export function getTodayDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function emptyDailyLog(dateKey = getTodayDateKey()): DailyNutritionLog {
  return {
    dateKey,
    meals: [],
    totals: { calories: 0, protein: 0, carbs: 0, fat: 0 },
  };
}

export function createMealEntry(
  slot: MealSlot,
  description: string,
  macros: Omit<ParsedMealEstimate, 'summary' | 'confidence'>,
  source: MealEntry['source'] = 'ai'
): MealEntry {
  return {
    id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    slot,
    description,
    protein: macros.protein,
    carbs: macros.carbs,
    fat: macros.fat,
    calories: macros.calories,
    loggedAt: new Date().toISOString(),
    source,
  };
}

export const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};
