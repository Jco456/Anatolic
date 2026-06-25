import { UserProfile } from '@/src/features/profile/types';
import { ParsedMealEstimate } from '@/src/features/nutrition/mealLogTypes';

const FOOD_ESTIMATES: Array<{ pattern: RegExp; protein: number; carbs: number; fat: number; calories: number }> = [
  { pattern: /\begg/i, protein: 12, carbs: 2, fat: 10, calories: 140 },
  { pattern: /\btoast|bread/i, protein: 4, carbs: 30, fat: 2, calories: 150 },
  { pattern: /\bchicken/i, protein: 31, carbs: 0, fat: 3, calories: 165 },
  { pattern: /\brice/i, protein: 4, carbs: 45, fat: 1, calories: 205 },
  { pattern: /\bsalmon/i, protein: 25, carbs: 0, fat: 12, calories: 230 },
  { pattern: /\boat/i, protein: 6, carbs: 27, fat: 3, calories: 150 },
  { pattern: /\byogurt|greek/i, protein: 15, carbs: 8, fat: 4, calories: 120 },
  { pattern: /\bshake|whey|protein powder/i, protein: 25, carbs: 5, fat: 2, calories: 140 },
  { pattern: /\bavocado/i, protein: 2, carbs: 9, fat: 15, calories: 160 },
  { pattern: /\bsteak|beef/i, protein: 26, carbs: 0, fat: 15, calories: 250 },
  { pattern: /\btofu/i, protein: 12, carbs: 3, fat: 6, calories: 110 },
  { pattern: /\bbanana/i, protein: 1, carbs: 27, fat: 0, calories: 105 },
];

function countMultiplier(text: string): number {
  const numMatch = text.match(/(\d+)\s*(egg|slice|piece|cup|scoop|g|gram)/i);
  if (numMatch) return Math.min(4, Math.max(1, parseInt(numMatch[1], 10)));
  if (/\bdouble|2x|two\b/i.test(text)) return 2;
  return 1;
}

export function parseMealMock(description: string, profile: UserProfile | null): ParsedMealEstimate {
  const lower = description.toLowerCase();
  const mult = countMultiplier(lower);

  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let calories = 0;
  let matched = 0;

  for (const item of FOOD_ESTIMATES) {
    if (item.pattern.test(lower)) {
      protein += item.protein * mult;
      carbs += item.carbs * mult;
      fat += item.fat * mult;
      calories += item.calories * mult;
      matched += 1;
    }
  }

  if (matched === 0) {
    const baseCal = profile?.macros.calories ? Math.round(profile.macros.calories * 0.2) : 400;
    return {
      protein: Math.round(baseCal * 0.25 / 4),
      carbs: Math.round(baseCal * 0.45 / 4),
      fat: Math.round(baseCal * 0.3 / 9),
      calories: baseCal,
      summary: description.slice(0, 80),
      confidence: 'low',
    };
  }

  return {
    protein: Math.round(protein),
    carbs: Math.round(carbs),
    fat: Math.round(fat),
    calories: Math.round(calories || protein * 4 + carbs * 4 + fat * 9),
    summary: description.slice(0, 80),
    confidence: matched >= 2 ? 'medium' : 'low',
  };
}
