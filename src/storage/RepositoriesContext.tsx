import React, { createContext, useContext, useMemo } from 'react';
import { useAuth } from '@/src/features/auth/AuthContext';
import { createRepositories } from '@/src/storage/createRepositories';
import { AppRepositories } from '@/src/storage/repository';
import { createAsyncStorageRepositories } from '@/src/storage/asyncStorageRepo';

const RepositoriesContext = createContext<AppRepositories | null>(null);

const guestRepositories = createAsyncStorageRepositories();

export function RepositoriesProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isConfigured } = useAuth();

  const repositories = useMemo(() => {
    if (!isConfigured || !isSignedIn) return guestRepositories;
    return createRepositories(true);
  }, [isSignedIn, isConfigured]);

  return (
    <RepositoriesContext.Provider value={repositories}>{children}</RepositoriesContext.Provider>
  );
}

export function useRepositories(): AppRepositories {
  const context = useContext(RepositoriesContext);
  if (!context) {
    throw new Error('useRepositories must be used within RepositoriesProvider');
  }
  return context;
}
