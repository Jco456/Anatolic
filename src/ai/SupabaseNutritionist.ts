import { NutritionistClient, NutritionistReplyOptions } from './NutritionistClient';
import { UserProfile } from '@/src/features/profile/types';
import { ChatMessage } from '@/src/features/nutrition/types';
import { fetchNutritionReply } from '@/src/services/aiProxy';

export class SupabaseNutritionist implements NutritionistClient {
  async reply(
    messages: ChatMessage[],
    profile: UserProfile | null,
    options?: NutritionistReplyOptions
  ): Promise<string> {
    return fetchNutritionReply(messages, profile, options?.coachContext);
  }
}
