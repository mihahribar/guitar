/** The plan, the running session and the log in localStorage; blocked storage reads as empty */

import { dateKey } from './dates';
import { addToLog, parseLog, pruneLog } from './log';
import { decodePlan, encodePlan } from './planUrl';
import { parseSession, totalSpent } from './session';
import type { LogEntry, Plan, PracticeSession } from './types';

const PLAN_STORAGE_KEY = 'guitar-app-practice-plan';
const SESSION_STORAGE_KEY = 'guitar-app-practice-session';
const LOG_STORAGE_KEY = 'guitar-app-practice-log';

// Storage throws in private windows and when site data is blocked
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Whether the value was stored; `null` removes the key */
function write(key: string, value: string | null): boolean {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.warn('Could not save the practice data', error);
    return false;
  }
}

/** Stored as the plan's link params, so a stored plan is checked the same way as a linked one */
export function loadPlan(): Plan | undefined {
  return decodePlan(new URLSearchParams(read(PLAN_STORAGE_KEY) ?? ''));
}

export function savePlan(plan: Plan): void {
  write(PLAN_STORAGE_KEY, encodePlan(plan).toString());
}

export function saveSession(session: PracticeSession): void {
  write(SESSION_STORAGE_KEY, JSON.stringify(session));
}

/**
 * Ends a session: its time joins the log under the date it started, and the
 * stored session is cleared. `done` marks that date finished. If the log cannot
 * be written the stored session stays, so the time is not lost. Adds nothing
 * when the session is no longer stored, because another tab has closed it.
 */
export function closeSession(session: PracticeSession, done: boolean, today: Date): void {
  if (parseSession(read(SESSION_STORAGE_KEY))?.date !== session.date) return;

  const entry = { date: session.date, spent: totalSpent(session), done };
  const log = pruneLog(addToLog(parseLog(read(LOG_STORAGE_KEY)), entry), today);
  if (write(LOG_STORAGE_KEY, JSON.stringify(log))) write(SESSION_STORAGE_KEY, null);
}

/** Today's stored session. One from an earlier date is closed first, not done. */
export function loadSession(today: Date): PracticeSession | undefined {
  const session = parseSession(read(SESSION_STORAGE_KEY));
  if (!session || session.date >= dateKey(today)) return session;
  closeSession(session, false, today);
  return undefined;
}

/** The last 60 days. Load the session first, so the time of an expired one is in it. */
export function loadLog(today: Date): LogEntry[] {
  return pruneLog(parseLog(read(LOG_STORAGE_KEY)), today);
}
