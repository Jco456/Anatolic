import { MockNutritionist } from './MockNutritionist';
import { SupabaseNutritionist } from './SupabaseNutritionist';
import { NutritionistClient } from './NutritionistClient';
import { AiMode } from './types';

const mockClient = new MockNutritionist();
const cloudClient = new SupabaseNutritionist();

export function createNutritionistClient(isSignedIn: boolean): {
  client: NutritionistClient;
  mode: AiMode;
} {
  if (!isSignedIn) {
    return { client: mockClient, mode: 'mock' };
  }
  return { client: cloudClient, mode: 'cloud' };
}

export type { AiMode };
