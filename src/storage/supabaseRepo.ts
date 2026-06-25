import { supabase } from '@/src/lib/supabase';
import { UserProfile } from '@/src/features/profile/types';
import { DEFAULT_BODY_GOALS, DEFAULT_FOCUS_AREAS } from '@/src/features/profile/bodyGoals';
import type { BodyComposition } from '@/src/features/profile/bodyMetrics';
import { ChatMessage } from '@/src/features/nutrition/types';
import { WeeklySchedule, createDefaultSchedule } from '@/src/features/workouts/types';
import { applyWeekRollover, parseStoredSchedule, serializeSchedule } from '@/src/features/workouts/weekRollover';
import {
  AppRepositories,
  ChatRepository,
  NutritionLogRepository,
  ProfileRepository,
  WorkoutRepository,
} from './repository';
import { DailyNutritionLog } from '@/src/features/nutrition/mealLogTypes';
import {
  isProfileStubStats,
  shouldPreferLocalBodyStats,
} from '@/src/features/profile/profileMerge';
import { calculateMacrosFromInput, calculateTDEE } from '@/src/features/profile/calculations';

type PersonalizationData = {
  bodyComposition?: BodyComposition;
  initialWeightKg?: number;
  targetWeightKg?: number;
  startBodyFatPercent?: number;
  targetBodyFatPercent?: number;
  targetSkeletalMuscleMassKg?: number;
  aiTargetSummary?: string;
  programWeeks?: number;
};

type ProfileRow = {
  id: string;
  name: string;
  age: number;
  sex: string;
  height_cm: number;
  weight_kg: number;
  goal: string;
  activity_level: string;
  dietary_preference: string;
  workout_preferences: UserProfile['workoutPreferences'];
  body_goals: UserProfile['bodyGoals'];
  focus_areas: UserProfile['focusAreas'];
  exercise_weights: Record<string, number>;
  personalization: PersonalizationData;
  macros: UserProfile['macros'];
  created_at: string;
  updated_at: string;
};

function personalizationFromProfile(profile: UserProfile): PersonalizationData {
  return {
    bodyComposition: profile.bodyComposition,
    initialWeightKg: profile.initialWeightKg,
    targetWeightKg: profile.targetWeightKg,
    startBodyFatPercent: profile.startBodyFatPercent,
    targetBodyFatPercent: profile.targetBodyFatPercent,
    targetSkeletalMuscleMassKg: profile.targetSkeletalMuscleMassKg,
    aiTargetSummary: profile.aiTargetSummary,
    programWeeks: profile.programWeeks,
  };
}

function applyPersonalization(profile: UserProfile, data?: PersonalizationData | null): UserProfile {
  if (!data) return profile;
  return {
    ...profile,
    bodyComposition: data.bodyComposition ?? profile.bodyComposition,
    initialWeightKg: data.initialWeightKg ?? profile.initialWeightKg,
    targetWeightKg: data.targetWeightKg ?? profile.targetWeightKg,
    startBodyFatPercent: data.startBodyFatPercent ?? profile.startBodyFatPercent,
    targetBodyFatPercent: data.targetBodyFatPercent ?? profile.targetBodyFatPercent,
    targetSkeletalMuscleMassKg: data.targetSkeletalMuscleMassKg ?? profile.targetSkeletalMuscleMassKg,
    aiTargetSummary: data.aiTargetSummary ?? profile.aiTargetSummary,
    programWeeks: data.programWeeks ?? profile.programWeeks,
  };
}

function rowToProfile(row: ProfileRow): UserProfile {
  const base: UserProfile = {
    id: row.id,
    name: row.name,
    age: row.age,
    sex: row.sex as UserProfile['sex'],
    heightCm: Number(row.height_cm),
    weightKg: Number(row.weight_kg),
    goal: row.goal as UserProfile['goal'],
    activityLevel: row.activity_level as UserProfile['activityLevel'],
    dietaryPreference: row.dietary_preference as UserProfile['dietaryPreference'],
    workoutPreferences: row.workout_preferences,
    bodyGoals: row.body_goals ?? DEFAULT_BODY_GOALS,
    focusAreas: row.focus_areas ?? DEFAULT_FOCUS_AREAS,
    macros: row.macros,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  return applyPersonalization(base, row.personalization);
}

function profileToRow(profile: UserProfile) {
  return {
    id: profile.id,
    name: profile.name,
    age: profile.age,
    sex: profile.sex,
    height_cm: profile.heightCm,
    weight_kg: profile.weightKg,
    goal: profile.goal,
    activity_level: profile.activityLevel,
    dietary_preference: profile.dietaryPreference,
    workout_preferences: profile.workoutPreferences,
    body_goals: profile.bodyGoals ?? DEFAULT_BODY_GOALS,
    focus_areas: profile.focusAreas ?? DEFAULT_FOCUS_AREAS,
    personalization: personalizationFromProfile(profile),
    macros: profile.macros,
    created_at: profile.createdAt,
    updated_at: profile.updatedAt,
  };
}

/** Supabase `profiles` upsert payload — shared by save and guest→cloud migration. */
export function userProfileToSupabaseRow(profile: UserProfile) {
  return profileToRow(profile);
}

export function mergeProfiles(cloud: UserProfile, local: UserProfile | null): UserProfile {
  if (!local) return cloud;

  const cloudNewer = new Date(cloud.updatedAt) >= new Date(local.updatedAt);
  const primary = cloudNewer ? cloud : local;
  const secondary = cloudNewer ? local : cloud;
  const preferLocalBody = shouldPreferLocalBodyStats(local, cloud);

  const bodySource = preferLocalBody ? local : primary;

  const merged = applyPersonalization(
    {
      ...secondary,
      ...primary,
      name: primary.name?.trim() ? primary.name : secondary.name,
      age: bodySource.age,
      heightCm: bodySource.heightCm,
      weightKg: bodySource.weightKg,
      sex: bodySource.sex,
      goal: primary.goal,
      activityLevel: primary.activityLevel,
      dietaryPreference: primary.dietaryPreference,
      workoutPreferences: primary.workoutPreferences,
      bodyGoals:
        primary.bodyGoals && primary.bodyGoals.length > 0
          ? primary.bodyGoals
          : (secondary.bodyGoals ?? DEFAULT_BODY_GOALS),
      focusAreas:
        primary.focusAreas && primary.focusAreas.length > 0
          ? primary.focusAreas
          : (secondary.focusAreas ?? DEFAULT_FOCUS_AREAS),
      updatedAt: preferLocalBody
        ? local.updatedAt
        : primary.updatedAt,
      createdAt: secondary.createdAt || primary.createdAt,
    },
    {
      ...personalizationFromProfile(secondary),
      ...personalizationFromProfile(primary),
    }
  );

  if (preferLocalBody || !isProfileStubStats(merged)) {
    const tdee = calculateTDEE(
      merged.weightKg,
      merged.heightCm,
      merged.age,
      merged.sex,
      merged.activityLevel
    );
    return {
      ...merged,
      macros: calculateMacrosFromInput(
        {
          weightKg: merged.weightKg,
          age: merged.age,
          goal: merged.goal,
          activityLevel: merged.activityLevel,
          experienceLevel: merged.workoutPreferences.experienceLevel,
          bodyGoals: merged.bodyGoals,
        },
        tdee
      ),
    };
  }

  return merged;
}

async function getUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error('Not authenticated');
  return data.user.id;
}

class SupabaseProfileRepo implements ProfileRepository {
  async getProfile(): Promise<UserProfile | null> {
    const userId = await getUserId();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    if (!data || !data.name) return null;
    return rowToProfile(data as ProfileRow);
  }

  async saveProfile(profile: UserProfile): Promise<void> {
    const userId = await getUserId();
    const row = profileToRow({
      ...profile,
      id: userId,
      updatedAt: new Date().toISOString(),
    });
    const { error } = await supabase.from('profiles').upsert(row);
    if (error) throw error;
  }

  async isOnboardingComplete(): Promise<boolean> {
    const profile = await this.getProfile();
    return profile !== null && profile.name.trim().length > 0;
  }

  async setOnboardingComplete(_complete: boolean): Promise<void> {
    // Onboarding gate stays local; cloud infers completion from profile data.
  }
}

class SupabaseWorkoutRepo implements WorkoutRepository {
  async getSchedule(): Promise<WeeklySchedule> {
    const userId = await getUserId();
    const { data, error } = await supabase
      .from('weekly_schedules')
      .select('days')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;
    if (!data?.days) {
      return createDefaultSchedule();
    }
    const parsed = parseStoredSchedule(data.days as import('@/src/features/workouts/weekRollover').StoredSchedulePayload);
    return applyWeekRollover(parsed);
  }

  async saveSchedule(schedule: WeeklySchedule): Promise<void> {
    const userId = await getUserId();
    const payload = serializeSchedule(schedule);
    const { error } = await supabase.from('weekly_schedules').upsert(
      {
        user_id: userId,
        days: payload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    if (error) throw error;
  }
}

class SupabaseChatRepo implements ChatRepository {
  async getMessages(): Promise<ChatMessage[]> {
    const userId = await getUserId();
    const { data, error } = await supabase
      .from('chat_messages')
      .select('id, role, content, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data ?? []).map((row) => ({
      id: row.id,
      role: row.role as ChatMessage['role'],
      content: row.content,
      timestamp: row.created_at,
    }));
  }

  async saveMessages(messages: ChatMessage[]): Promise<void> {
    const userId = await getUserId();
    await supabase.from('chat_messages').delete().eq('user_id', userId);

    if (messages.length === 0) return;

    const rows = messages.map((m) => ({
      id: m.id.length === 36 ? m.id : undefined,
      user_id: userId,
      role: m.role,
      content: m.content,
      created_at: m.timestamp,
    }));

    const { error } = await supabase.from('chat_messages').insert(rows);
    if (error) throw error;
  }

  async clearMessages(): Promise<void> {
    const userId = await getUserId();
    const { error } = await supabase.from('chat_messages').delete().eq('user_id', userId);
    if (error) throw error;
  }
}

class SupabaseNutritionLogRepo implements NutritionLogRepository {
  async getDailyLog(dateKey: string): Promise<DailyNutritionLog | null> {
    const userId = await getUserId();
    const { data, error } = await supabase
      .from('daily_nutrition_logs')
      .select('date_key, meals, totals')
      .eq('user_id', userId)
      .eq('date_key', dateKey)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;
    return {
      dateKey: data.date_key as string,
      meals: data.meals as DailyNutritionLog['meals'],
      totals: data.totals as DailyNutritionLog['totals'],
    };
  }

  async saveDailyLog(log: DailyNutritionLog): Promise<void> {
    const userId = await getUserId();
    const { error } = await supabase.from('daily_nutrition_logs').upsert(
      {
        user_id: userId,
        date_key: log.dateKey,
        meals: log.meals,
        totals: log.totals,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,date_key' }
    );
    if (error) throw error;
  }
}

export function createSupabaseRepositories(): AppRepositories {
  return {
    profile: new SupabaseProfileRepo(),
    workouts: new SupabaseWorkoutRepo(),
    chat: new SupabaseChatRepo(),
    nutritionLog: new SupabaseNutritionLogRepo(),
  };
}

export async function hasCloudProfile(): Promise<boolean> {
  const userId = await getUserId();
  const { data } = await supabase.from('profiles').select('name').eq('id', userId).maybeSingle();
  return Boolean(data?.name?.trim());
}

export async function hasCloudSchedule(): Promise<boolean> {
  const userId = await getUserId();
  const { data } = await supabase.from('weekly_schedules').select('id').eq('user_id', userId).maybeSingle();
  return Boolean(data);
}

export async function hasCloudChat(): Promise<boolean> {
  const userId = await getUserId();
  const { count } = await supabase
    .from('chat_messages')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);
  return (count ?? 0) > 0;
}
