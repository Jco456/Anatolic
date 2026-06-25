import {
  AppRepositories,
  ChatRepository,
  ProfileRepository,
  WorkoutRepository,
} from './repository';
import { createAsyncStorageRepositories } from './asyncStorageRepo';
import { createSupabaseRepositories } from './supabaseRepo';
import { createHybridRepositories } from './hybridRepo';

export function createRepositories(isSignedIn: boolean): AppRepositories {
  if (!isSignedIn) {
    return createAsyncStorageRepositories();
  }
  const local = createAsyncStorageRepositories();
  const remote = createSupabaseRepositories();
  return createHybridRepositories(remote, local);
}
