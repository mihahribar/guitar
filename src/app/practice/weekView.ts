/** What the page shows about this week, and which plan it opens with */

import { addDays, weekDates, weekdayOf } from './dates';
import { addToLog, weekTotals } from './log';
import { decodePlan, encodePlan } from './planUrl';
import { totalSpent } from './session';
import {
  TOPICS,
  type DayPlan,
  type LogEntry,
  type Plan,
  type PracticeSession,
  type Topic,
  type Weekday,
} from './types';

/** Local midnight of a `YYYY-MM-DD` key */
export function dateOfKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

interface WeekRow {
  weekday: Weekday;
  /** Its routine; a rest day has none */
  day: DayPlan | undefined;
  isToday: boolean;
  isDone: boolean;
}

/** The week holding `today`, Monday first */
export function weekRows(plan: Plan, today: Date, log: readonly LogEntry[]): WeekRow[] {
  const { doneDates } = weekTotals(log, today);
  return weekDates(today).map((date, index) => ({
    weekday: index as Weekday,
    day: plan.days.find(({ weekday }) => weekday === index),
    isToday: index === weekdayOf(today),
    isDone: doneDates.includes(date),
  }));
}

/** Whole minutes practiced this week, with those of the open session */
export function minutesThisWeek(
  log: readonly LogEntry[],
  session: PracticeSession | undefined,
  today: Date
): number {
  const entries = session
    ? addToLog(log, { date: session.date, spent: totalSpent(session), done: false })
    : log;
  return Math.floor(weekTotals(entries, today).spent / 60_000);
}

export function isTomorrow(weekday: Weekday, today: Date): boolean {
  return weekdayOf(addDays(today, 1)) === weekday;
}

export const samePlan = (a: Plan, b: Plan) => encodePlan(a).toString() === encodePlan(b).toString();

/**
 * The plan in the address bar when the learner has to decide about it. The
 * address of an own page visit holds the learner's plan as it was then, so
 * going back to it after an edit asks nothing.
 */
export function offeredPlan(
  search: string,
  saved: Plan | undefined,
  isOwnVisit: boolean
): Plan | undefined {
  if (saved && isOwnVisit) return undefined;
  const linked = decodePlan(new URLSearchParams(search));
  return linked && saved && samePlan(linked, saved) ? undefined : linked;
}

/** The topics a day practices, without the steps every day has */
export function dayTopics(day: DayPlan): Topic[] {
  return TOPICS.filter((topic) => day.steps.some(({ kind }) => kind === topic));
}
