import { UserProfile } from '@/src/features/profile/types';
import { ParsedMealEstimate, MealSlot } from '@/src/features/nutrition/mealLogTypes';
import { fetchMealParse } from '@/src/services/aiProxy';
import { parseMealMock } from '@/src/ai/MockMealParser';

export async function parseMealDescription(
  description: string,
  profile: UserProfile | null,
  options?: { slot?: MealSlot; useCloud?: boolean }
): Promise<ParsedMealEstimate> {
  if (options?.useCloud) {
    try {
      const result = await fetchMealParse(description, profile, options.slot);
      return {
        protein: Math.round(result.protein),
        carbs: Math.round(result.carbs),
        fat: Math.round(result.fat),
        calories: Math.round(result.calories),
        summary: result.summary,
        confidence: (result.confidence as ParsedMealEstimate['confidence']) ?? 'medium',
      };
    } catch {
      return parseMealMock(description, profile);
    }
  }
  return parseMealMock(description, profile);
}
