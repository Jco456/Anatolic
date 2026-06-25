import {
  AppRepositories,
  ChatRepository,
  ProfileRepository,
  WorkoutRepository,
} from './repository';
import { UserProfile } from '@/src/features/profile/types';
import { ChatMessage } from '@/src/features/nutrition/types';
import { DailyNutritionLog } from '@/src/features/nutrition/mealLogTypes';
import { WeeklySchedule } from '@/src/features/workouts/types';
import { mergeProfiles } from './supabaseRepo';
import { shouldPreferLocalBodyStats } from '@/src/features/profile/profileMerge';
import { NutritionLogRepository } from './repository';

function createHybridProfileRepo(
  remote: ProfileRepository,
  local: ProfileRepository
): ProfileRepository {
  return {
    async getProfile() {
      const localProfile = await local.getProfile();
      try {
        const cloud = await remote.getProfile();
        if (cloud) {
          const merged = mergeProfiles(cloud, localProfile);
          await local.saveProfile(merged);
          if (localProfile && shouldPreferLocalBodyStats(localProfile, cloud)) {
            try {
              await remote.saveProfile(merged);
            } catch {
              // Cloud sync retries on next save
            }
          }
          return merged;
        }
      } catch {
        // Fall back to cache when offline
      }
      return localProfile;
    },
    async saveProfile(profile: UserProfile) {
      await local.saveProfile(profile);
      try {
        await remote.saveProfile(profile);
      } catch {
        // Local write succeeds; cloud sync retries on next load
      }
    },
    isOnboardingComplete: () => local.isOnboardingComplete(),
    setOnboardingComplete: (complete) => local.setOnboardingComplete(complete),
  };
}

function createHybridWorkoutRepo(
  remote: WorkoutRepository,
  local: WorkoutRepository
): WorkoutRepository {
  return {
    async getSchedule() {
      try {
        const cloud = await remote.getSchedule();
        await local.saveSchedule(cloud);
        return cloud;
      } catch {
        return local.getSchedule();
      }
    },
    async saveSchedule(schedule: WeeklySchedule) {
      await local.saveSchedule(schedule);
      try {
        await remote.saveSchedule(schedule);
      } catch {
        // Offline cache preserved
      }
    },
  };
}

function createHybridChatRepo(remote: ChatRepository, local: ChatRepository): ChatRepository {
  return {
    async getMessages() {
      try {
        const cloud = await remote.getMessages();
        if (cloud.length > 0) {
          await local.saveMessages(cloud);
          return cloud;
        }
      } catch {
        // Fall back to cache
      }
      return local.getMessages();
    },
    async saveMessages(messages: ChatMessage[]) {
      await local.saveMessages(messages);
      try {
        await remote.saveMessages(messages);
      } catch {
        // Offline cache preserved
      }
    },
    async clearMessages() {
      await local.clearMessages();
      try {
        await remote.clearMessages();
      } catch {
        // Offline cache cleared
      }
    },
  };
}

function createHybridNutritionLogRepo(
  remote: NutritionLogRepository,
  local: NutritionLogRepository
): NutritionLogRepository {
  return {
    async getDailyLog(dateKey: string) {
      try {
        const cloud = await remote.getDailyLog(dateKey);
        if (cloud) {
          await local.saveDailyLog(cloud);
          return cloud;
        }
      } catch {
        // offline
      }
      return local.getDailyLog(dateKey);
    },
    async saveDailyLog(log: DailyNutritionLog) {
      await local.saveDailyLog(log);
      try {
        await remote.saveDailyLog(log);
      } catch {
        // offline cache preserved
      }
    },
  };
}

export function createHybridRepositories(
  remote: AppRepositories,
  local: AppRepositories
): AppRepositories {
  return {
    profile: createHybridProfileRepo(remote.profile, local.profile),
    workouts: createHybridWorkoutRepo(remote.workouts, local.workouts),
    chat: createHybridChatRepo(remote.chat, local.chat),
    nutritionLog: createHybridNutritionLogRepo(remote.nutritionLog, local.nutritionLog),
  };
}
