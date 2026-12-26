/** Minutes practiced and days finished, one entry per local date */

import { addDays, dateKey, isDateKey, weekDates } from './dates';
import type { LogEntry } from './types';

const LOG_DAYS = 60;

/** Adds practiced milliseconds to a date's entry; a finished date stays finished */
export function addToLog(log: readonly LogEntry[], { date, spent, done }: LogEntry): LogEntry[] {
  const existing = log.find((entry) => entry.date === date);
  if (existing) {
    return log.map((entry) =>
      entry === existing ? { date, spent: entry.spent + spent, done: entry.done || done } : entry
    );
  }
  return spent > 0 || done ? [...log, { date, spent, done }] : [...log];
}

/** Drops entries older than the last 60 days, `today` included */
export function pruneLog(log: readonly LogEntry[], today: Date): LogEntry[] {
  const oldest = dateKey(addDays(today, 1 - LOG_DAYS));
  return log.filter((entry) => entry.date >= oldest);
}

/** Milliseconds practiced and dates finished in the week holding `date` */
export function weekTotals(
  log: readonly LogEntry[],
  date: Date
): { spent: number; doneDates: string[] } {
  const dates = weekDates(date);
  const entries = log.filter((entry) => dates.includes(entry.date));
  return {
    spent: entries.reduce((total, entry) => total + entry.spent, 0),
    doneDates: dates.filter((key) => entries.some((entry) => entry.date === key && entry.done)),
  };
}

function isLogEntry(value: unknown): value is LogEntry {
  const entry = value as Partial<LogEntry> | null | undefined;
  return (
    isDateKey(entry?.date) &&
    Number.isFinite(entry?.spent) &&
    (entry?.spent as number) >= 0 &&
    typeof entry?.done === 'boolean'
  );
}

/** The log from stored JSON; entries that are not valid are dropped and repeated dates merged */
export function parseLog(json: string | null): LogEntry[] {
  try {
    const value: unknown = JSON.parse(json ?? '[]');
    if (!Array.isArray(value)) return [];
    return value.filter(isLogEntry).reduce<LogEntry[]>(addToLog, []);
  } catch {
    return [];
  }
}
