import { WeeklySchedule } from './types';

/** Monday-start week key: YYYY-MM-DD of the Monday for the current week */
export function getCurrentWeekKey(date = new Date()): string {
  const d = new Date(date);
  const jsDay = d.getDay();
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  d.setDate(d.getDate() + mondayOffset);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

export function applyWeekRollover(schedule: WeeklySchedule, date = new Date()): WeeklySchedule {
  const weekKey = getCurrentWeekKey(date);
  if (schedule.weekKey === weekKey) return schedule;

  return {
    weekKey,
    days: schedule.days.map((day) => ({
      ...day,
      completed: false,
      sessionLocked: false,
      exercises: day.exercises.map((exercise) => ({
        ...exercise,
        completed: false,
      })),
    })),
  };
}

export type StoredSchedulePayload =
  | WeeklySchedule
  | WeeklySchedule['days']
  | { weekKey?: string; days: WeeklySchedule['days'] };

export function parseStoredSchedule(raw: StoredSchedulePayload | null | undefined): WeeklySchedule {
  if (!raw) return applyWeekRollover({ days: [] });

  if (Array.isArray(raw)) {
    return applyWeekRollover({ days: raw });
  }

  if ('days' in raw && Array.isArray(raw.days)) {
    return applyWeekRollover({
      weekKey: raw.weekKey,
      days: raw.days,
    });
  }

  if ('days' in (raw as WeeklySchedule)) {
    return applyWeekRollover(raw as WeeklySchedule);
  }

  return applyWeekRollover({ days: [] });
}

export function serializeSchedule(schedule: WeeklySchedule): { weekKey: string; days: WeeklySchedule['days'] } {
  const weekKey = schedule.weekKey ?? getCurrentWeekKey();
  return { weekKey, days: schedule.days };
}
