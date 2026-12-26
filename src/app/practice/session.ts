/** A running practice session: where the learner is and how long each step was practiced */

import { APP_PAGES } from '../navigation/pages';
import { dateKey, isDateKey } from './dates';
import { MAX_STEP_MINUTES, MIN_STEP_MINUTES, STEP_KINDS } from './plan';
import type { PracticeSession, SessionStep, Weekday } from './types';

const MS_PER_MINUTE = 60_000;

/** Starts a session on `date` with the routine of `weekday`; `steps` holds at least one step */
export function createSession(date: Date, weekday: Weekday, steps: SessionStep[]): PracticeSession {
  return { date: dateKey(date), weekday, steps, index: 0, spent: steps.map(() => 0) };
}

/** Milliseconds left in the current step */
export function remainingMs({ steps, index, spent }: PracticeSession): number {
  return steps[index].minutes * MS_PER_MINUTE - spent[index];
}

/** Adds practiced time to the current step, up to its planned length */
export function addElapsed(session: PracticeSession, ms: number): PracticeSession {
  const added = Math.min(ms, remainingMs(session));
  // The clock can be set back while a step runs
  if (!(added > 0)) return session;
  return {
    ...session,
    spent: session.spent.map((spent, i) => (i === session.index ? spent + added : spent)),
  };
}

/** Moves to the next step; the last step stays, because Finish ends the session there */
export function nextStep(session: PracticeSession): PracticeSession {
  return { ...session, index: Math.min(session.index + 1, session.steps.length - 1) };
}

export function previousStep(session: PracticeSession): PracticeSession {
  return { ...session, index: Math.max(session.index - 1, 0) };
}

/** Milliseconds practiced in all steps */
export function totalSpent(session: PracticeSession): number {
  return session.spent.reduce((total, spent) => total + spent, 0);
}

const isIntegerBetween = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

function isSessionStep(value: unknown): value is SessionStep {
  const step = value as Partial<SessionStep> | null | undefined;
  return (
    STEP_KINDS.some((kind) => kind === step?.kind) &&
    isIntegerBetween(step?.minutes, MIN_STEP_MINUTES, MAX_STEP_MINUTES) &&
    typeof step?.title === 'string' &&
    typeof step.instruction === 'string' &&
    APP_PAGES.some((page) => page === step.page) &&
    typeof step.search === 'string' &&
    (step.search === '' || step.search.startsWith('?'))
  );
}

function isSession(value: unknown): value is PracticeSession {
  const session = value as Partial<PracticeSession> | null | undefined;
  const steps = session?.steps;
  const spent = session?.spent;
  return (
    isDateKey(session?.date) &&
    isIntegerBetween(session?.weekday, 0, 6) &&
    Array.isArray(steps) &&
    steps.every(isSessionStep) &&
    isIntegerBetween(session?.index, 0, steps.length - 1) &&
    Array.isArray(spent) &&
    spent.length === steps.length &&
    spent.every((ms, i) => Number.isFinite(ms) && ms >= 0 && ms <= steps[i].minutes * MS_PER_MINUTE)
  );
}

/** A session from stored JSON, or `undefined` when any part of it is not valid */
export function parseSession(json: string | null): PracticeSession | undefined {
  try {
    const value: unknown = JSON.parse(json ?? 'null');
    return isSession(value) ? value : undefined;
  } catch {
    return undefined;
  }
}
