import { MacroTargets, UserProfile } from '@/src/features/profile/types';
import { DailyNutritionLog, MealEntry, MealSlot } from './mealLogTypes';

export function sumMealMacros(meals: MealEntry[]): MacroTargets {
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function appendMealToLog(log: DailyNutritionLog, meal: MealEntry): DailyNutritionLog {
  const meals = [...log.meals, meal];
  return { ...log, meals, totals: sumMealMacros(meals) };
}

export function getRemainingMacros(
  profile: UserProfile | null,
  log: DailyNutritionLog | null
): MacroTargets {
  const targets = profile?.macros ?? { calories: 2000, protein: 150, carbs: 200, fat: 65 };
  const consumed = log?.totals ?? { calories: 0, protein: 0, carbs: 0, fat: 0 };
  return {
    calories: Math.max(0, Math.round(targets.calories - consumed.calories)),
    protein: Math.max(0, Math.round(targets.protein - consumed.protein)),
    carbs: Math.max(0, Math.round(targets.carbs - consumed.carbs)),
    fat: Math.max(0, Math.round(targets.fat - consumed.fat)),
  };
}

export function getSlotMeals(log: DailyNutritionLog, slot: MealSlot): MealEntry[] {
  return log.meals.filter((m) => m.slot === slot);
}

export function buildCoachRecommendation(
  remaining: MacroTargets,
  slot?: MealSlot
): string | null {
  if (remaining.protein <= 0) return null;
  const mealHint =
    slot === 'dinner'
      ? 'For dinner'
      : slot === 'lunch'
        ? 'For lunch'
        : slot === 'breakfast'
          ? 'For breakfast'
          : 'Next meal';

  if (remaining.protein <= 35) {
    return `${remaining.protein}g protein left — ${mealHint}: ~100g chicken breast (~31g protein) closes most of your gap.`;
  }
  return `${remaining.protein}g protein left today — aim for ~${Math.round(remaining.protein * 0.4)}g protein at your next meal.`;
}

export function formatRemainingSummary(remaining: MacroTargets): string {
  return `${remaining.protein}g protein · ${remaining.carbs}g carbs · ${remaining.fat}g fat · ${remaining.calories} kcal left`;
}
