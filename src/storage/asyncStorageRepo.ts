import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppRepositories,
  ChatRepository,
  ProfileRepository,
  WorkoutRepository,
} from './repository';
import { UserProfile } from '@/src/features/profile/types';
import { ChatMessage } from '@/src/features/nutrition/types';
import { DailyNutritionLog } from '@/src/features/nutrition/mealLogTypes';
import { WeeklySchedule, createDefaultSchedule } from '@/src/features/workouts/types';
import { applyWeekRollover, parseStoredSchedule, serializeSchedule } from '@/src/features/workouts/weekRollover';
import { NutritionLogRepository } from './repository';

const KEYS = {
  profile: '@anatolic/profile',
  onboarding: '@anatolic/onboarding_complete',
  workouts: '@anatolic/workouts',
  chat: '@anatolic/chat',
  nutritionLogs: '@anatolic/nutrition_logs',
} as const;

class AsyncStorageProfileRepo implements ProfileRepository {
  async getProfile(): Promise<UserProfile | null> {
    const raw = await AsyncStorage.getItem(KEYS.profile);
    return raw ? JSON.parse(raw) : null;
  }

  async saveProfile(profile: UserProfile): Promise<void> {
    await AsyncStorage.setItem(KEYS.profile, JSON.stringify(profile));
  }

  async isOnboardingComplete(): Promise<boolean> {
    const value = await AsyncStorage.getItem(KEYS.onboarding);
    return value === 'true';
  }

  async setOnboardingComplete(complete: boolean): Promise<void> {
    await AsyncStorage.setItem(KEYS.onboarding, complete ? 'true' : 'false');
  }
}

class AsyncStorageWorkoutRepo implements WorkoutRepository {
  async getSchedule(): Promise<WeeklySchedule> {
    const raw = await AsyncStorage.getItem(KEYS.workouts);
    if (!raw) return createDefaultSchedule();
    const parsed = parseStoredSchedule(JSON.parse(raw));
    return applyWeekRollover(parsed);
  }

  async saveSchedule(schedule: WeeklySchedule): Promise<void> {
    const payload = serializeSchedule(schedule);
    await AsyncStorage.setItem(KEYS.workouts, JSON.stringify(payload));
  }
}

class AsyncStorageChatRepo implements ChatRepository {
  async getMessages(): Promise<ChatMessage[]> {
    const raw = await AsyncStorage.getItem(KEYS.chat);
    return raw ? JSON.parse(raw) : [];
  }

  async saveMessages(messages: ChatMessage[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.chat, JSON.stringify(messages));
  }

  async clearMessages(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.chat);
  }
}

class AsyncStorageNutritionLogRepo implements NutritionLogRepository {
  private async readAll(): Promise<Record<string, DailyNutritionLog>> {
    const raw = await AsyncStorage.getItem(KEYS.nutritionLogs);
    return raw ? (JSON.parse(raw) as Record<string, DailyNutritionLog>) : {};
  }

  async getDailyLog(dateKey: string): Promise<DailyNutritionLog | null> {
    const all = await this.readAll();
    return all[dateKey] ?? null;
  }

  async saveDailyLog(log: DailyNutritionLog): Promise<void> {
    const all = await this.readAll();
    all[log.dateKey] = log;
    await AsyncStorage.setItem(KEYS.nutritionLogs, JSON.stringify(all));
  }
}

export function createAsyncStorageRepositories(): AppRepositories {
  return {
    profile: new AsyncStorageProfileRepo(),
    workouts: new AsyncStorageWorkoutRepo(),
    chat: new AsyncStorageChatRepo(),
    nutritionLog: new AsyncStorageNutritionLogRepo(),
  };
}

export const repositories = createAsyncStorageRepositories();
