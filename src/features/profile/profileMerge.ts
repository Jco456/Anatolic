import { UserProfile } from '@/src/features/profile/types';

/** Matches Supabase `profiles` table defaults from initial migration. */
export const PROFILE_STUB_STATS = {
  age: 25,
  heightCm: 175,
  weightKg: 75,
} as const;

export function isProfileStubStats(
  profile: Pick<UserProfile, 'age' | 'heightCm' | 'weightKg'>
): boolean {
  return (
    profile.age === PROFILE_STUB_STATS.age &&
    profile.heightCm === PROFILE_STUB_STATS.heightCm &&
    profile.weightKg === PROFILE_STUB_STATS.weightKg
  );
}

export function shouldPreferLocalBodyStats(local: UserProfile, cloud: UserProfile): boolean {
  if (isProfileStubStats(cloud) && !isProfileStubStats(local)) return true;
  if (isProfileStubStats(local)) return false;
  return new Date(local.updatedAt) > new Date(cloud.updatedAt);
}
