import { UserProfile } from '@/src/features/profile/types';
import { ChatMessage } from '@/src/features/nutrition/types';
import { DailyNutritionLog } from '@/src/features/nutrition/mealLogTypes';
import { WeeklySchedule } from '@/src/features/workouts/types';

export interface ProfileRepository {
  getProfile(): Promise<UserProfile | null>;
  saveProfile(profile: UserProfile): Promise<void>;
  isOnboardingComplete(): Promise<boolean>;
  setOnboardingComplete(complete: boolean): Promise<void>;
}

export interface WorkoutRepository {
  getSchedule(): Promise<WeeklySchedule>;
  saveSchedule(schedule: WeeklySchedule): Promise<void>;
}

export interface ChatRepository {
  getMessages(): Promise<ChatMessage[]>;
  saveMessages(messages: ChatMessage[]): Promise<void>;
  clearMessages(): Promise<void>;
}

export interface NutritionLogRepository {
  getDailyLog(dateKey: string): Promise<DailyNutritionLog | null>;
  saveDailyLog(log: DailyNutritionLog): Promise<void>;
}

export interface AppRepositories {
  profile: ProfileRepository;
  workouts: WorkoutRepository;
  chat: ChatRepository;
  nutritionLog: NutritionLogRepository;
}
