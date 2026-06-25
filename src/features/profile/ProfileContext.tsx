import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from '@/src/features/auth/AuthContext';
import { useRepositories } from '@/src/storage/RepositoriesContext';
import {
  getNutritionNotificationPrefs,
  rescheduleNutritionNotifications,
} from '@/src/features/nutrition/notificationSchedule';
import { createProfileFromForm, normalizeProfile, updateProfile } from './calculations';
import { ProfileFormData, UserProfile } from './types';
import { recordProfileSnapshot } from '@/src/services/profileHistory';

interface ProfileContextValue {
  profile: UserProfile | null;
  isLoading: boolean;
  onboardingComplete: boolean;
  saveProfile: (data: ProfileFormData) => Promise<void>;
  updateUserProfile: (data: Partial<ProfileFormData>) => Promise<void>;
  completeOnboarding: (data: ProfileFormData) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const repositories = useRepositories();
  const { isSignedIn, user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  const refreshProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      const [savedProfile, complete] = await Promise.all([
        repositories.profile.getProfile(),
        repositories.profile.isOnboardingComplete(),
      ]);
      setProfile(savedProfile ? normalizeProfile(savedProfile) : null);
      setOnboardingComplete(complete);
    } finally {
      setIsLoading(false);
    }
  }, [repositories]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile, isSignedIn, user?.id]);

  useEffect(() => {
    if (!profile || !onboardingComplete) return;
    getNutritionNotificationPrefs().then((prefs) =>
      rescheduleNutritionNotifications(prefs, profile)
    );
  }, [profile, onboardingComplete]);

  const saveProfile = useCallback(
    async (data: ProfileFormData) => {
      const newProfile = createProfileFromForm(data);
      const withId = user ? { ...newProfile, id: user.id } : newProfile;
      await repositories.profile.saveProfile(withId);
      await recordProfileSnapshot(withId, 'onboarding', 'Initial profile');
      setProfile(withId);
    },
    [repositories, user]
  );

  const updateUserProfile = useCallback(
    async (data: Partial<ProfileFormData>) => {
      if (!profile) return;
      const updated = updateProfile(profile, data);
      await repositories.profile.saveProfile(updated);
      await recordProfileSnapshot(updated, 'profile_edit');
      setProfile(updated);
    },
    [profile, repositories]
  );

  const completeOnboarding = useCallback(
    async (data: ProfileFormData) => {
      const newProfile = createProfileFromForm(data);
      const withId = user ? { ...newProfile, id: user.id } : newProfile;
      await repositories.profile.saveProfile(withId);
      await recordProfileSnapshot(withId, 'onboarding', 'Onboarding complete');
      await repositories.profile.setOnboardingComplete(true);
      setProfile(withId);
      setOnboardingComplete(true);
    },
    [repositories, user]
  );

  const value = useMemo(
    () => ({
      profile,
      isLoading,
      onboardingComplete,
      saveProfile,
      updateUserProfile,
      completeOnboarding,
      refreshProfile,
    }),
    [
      profile,
      isLoading,
      onboardingComplete,
      saveProfile,
      updateUserProfile,
      completeOnboarding,
      refreshProfile,
    ]
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within ProfileProvider');
  }
  return context;
}
