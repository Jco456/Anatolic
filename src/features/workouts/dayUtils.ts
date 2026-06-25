import { DayWorkout } from './types';

const REST_TITLES = new Set(['rest day', 'active recovery']);

export function isDayRestDay(day: DayWorkout | undefined): boolean {
  if (!day) return true;
  if (day.exercises.length > 0) return false;
  return REST_TITLES.has(day.title.trim().toLowerCase());
}

/** Scheduled training slot but no exercises generated yet (not a rest day). */
export function isDayUnplanned(day: DayWorkout | undefined): boolean {
  if (!day) return true;
  return day.exercises.length === 0 && !isDayRestDay(day);
}

export function getDayDisplayTitle(day: DayWorkout | undefined): string {
  if (!day) return 'Rest Day';
  if (isDayRestDay(day)) return 'Rest Day';
  return day.title;
}
