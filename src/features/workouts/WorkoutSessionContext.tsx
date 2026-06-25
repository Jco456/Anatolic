import React, { createContext, useContext } from 'react';
import { useWorkoutSession } from '@/src/features/workouts/useWorkoutSession';

type WorkoutSessionContextValue = ReturnType<typeof useWorkoutSession>;

const WorkoutSessionContext = createContext<WorkoutSessionContextValue | null>(null);

export function WorkoutSessionProvider({ children }: { children: React.ReactNode }) {
  const value = useWorkoutSession();
  return (
    <WorkoutSessionContext.Provider value={value}>{children}</WorkoutSessionContext.Provider>
  );
}

export function useWorkoutSessionContext() {
  const ctx = useContext(WorkoutSessionContext);
  if (!ctx) throw new Error('useWorkoutSessionContext must be used within WorkoutSessionProvider');
  return ctx;
}
