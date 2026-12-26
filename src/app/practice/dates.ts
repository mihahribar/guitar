/** Local calendar days. Days are counted as calendar dates, so a 23 or 25 hour day counts once */

import type { DayPlan, Plan, Weekday } from './types';

const MS_PER_DAY = 86_400_000;

/** 1970-01-05, the first Monday counted by `weekNumber`, in days since 1970-01-01 */
const FIRST_MONDAY = 4;

/** Local date as `YYYY-MM-DD`; these keys sort in date order */
export function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Whether a stored value is the key of a real date, so `2026-02-30` is not */
export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  return dateKey(new Date(year, month - 1, day)) === value;
}

/** The local date `days` calendar days later, or earlier when negative */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Weekday with Monday as 0 */
export function weekdayOf(date: Date): Weekday {
  return ((date.getDay() + 6) % 7) as Weekday;
}

/** Date keys of the week holding `date`, Monday first */
export function weekDates(date: Date): string[] {
  const monday = addDays(date, -weekdayOf(date));
  return Array.from({ length: 7 }, (_, day) => dateKey(addDays(monday, day)));
}

/** Weeks from the week of 1970-01-05 to the week holding `date` */
export function weekNumber(date: Date): number {
  const days = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;
  return Math.floor((days - FIRST_MONDAY) / 7);
}

/** First practice day after `date`; a plan with one day gives that same day a week later */
export function nextPracticeDay(plan: Plan, date: Date): DayPlan {
  const today = weekdayOf(date);
  return plan.days.find((day) => day.weekday > today) ?? plan.days[0];
}
