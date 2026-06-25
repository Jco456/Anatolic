import { UserProfile } from '@/src/features/profile/types';
import { ChatMessage } from '@/src/features/nutrition/types';
import { CoachContext } from '@/src/features/nutrition/coachContext';

export interface NutritionistReplyOptions {
  coachContext?: CoachContext | null;
}

export interface NutritionistClient {
  reply(
    messages: ChatMessage[],
    profile: UserProfile | null,
    options?: NutritionistReplyOptions
  ): Promise<string>;
}
