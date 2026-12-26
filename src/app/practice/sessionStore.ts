/**
 * The running session outside React: the clock, saving, and other tabs.
 *
 * While a step runs, `state.session` holds the time practiced up to
 * `runningSince`, and the time since then comes from `Date.now()`, so a
 * throttled background tab stays correct. `getRemainingMs` changes every
 * second and `getState` does not, so a page that shows the session is not drawn
 * again on each tick.
 */

import { dateKey } from './dates';
import {
  addElapsed,
  createSession,
  nextStep,
  parseSession,
  previousStep,
  remainingMs,
} from './session';
import { closeSession, loadLog, loadSession, saveSession } from './storage';
import type { LogEntry, PracticeSession, SessionStep, Weekday } from './types';

/** The names storage.ts saves under, to recognise a change made in another tab */
const SESSION_STORAGE_KEY = 'guitar-app-practice-session';
const LOG_STORAGE_KEY = 'guitar-app-practice-log';

const SAVE_INTERVAL_MS = 5000;
const SECOND_MS = 1000;
/** A second press this soon after a step opened belongs to the press that opened it */
const DOUBLE_PRESS_MS = 500;
/**
 * How often a paused session checks whether its date has passed. A session running in
 * another tab is saved here at least once a minute, and each save starts the wait again,
 * so this tab does not close it.
 */
const EXPIRY_CHECK_MS = 120_000;

interface SessionState {
  session: PracticeSession | undefined;
  /** `Date.now()` up to which `session.spent` counts; undefined while paused */
  runningSince: number | undefined;
  /** Steps opened by the learner in this tab; 0 for a session loaded from storage */
  stepsOpened: number;
  log: LogEntry[];
}

export type SessionStore = ReturnType<typeof createSessionStore>;

/** @param onTimeUp Called once when a running step reaches its planned length */
export function createSessionStore(onTimeUp: () => void) {
  const listeners = new Set<() => void>();
  let timer: number | undefined;
  /** `performance.now()` when the learner last opened a step */
  let openedAt = -Infinity;
  /** The session came from storage, and the learner has not resumed it or opened a step here */
  let untouched = true;
  // Loaded before the log, because loading adds an expired session to it
  const loaded = loadSession(new Date());
  let state: SessionState = {
    session: loaded,
    runningSince: undefined,
    stepsOpened: 0,
    log: loadLog(new Date()),
  };
  let remaining = loaded ? remainingMs(loaded) : 0;

  const isRunning = () => state.runningSince !== undefined;

  /** The session with the time since `runningSince` added */
  function current(now: number): PracticeSession | undefined {
    const { session, runningSince } = state;
    return session && runningSince !== undefined
      ? addElapsed(session, now - runningSince)
      : session;
  }

  function update(changes: Partial<SessionState>) {
    state = { ...state, ...changes };
    remaining = state.session ? remainingMs(state.session) : 0;
    schedule();
    listeners.forEach((listener) => listener());
  }

  /** Wakes at the next whole second of the countdown, or to check a paused session's date */
  function schedule() {
    window.clearTimeout(timer);
    if (state.session && !isRunning()) {
      timer = window.setTimeout(() => {
        if (!closeExpired()) schedule();
      }, EXPIRY_CHECK_MS);
      return;
    }
    if (!isRunning() || remaining <= 0) return;
    timer = window.setTimeout(tick, remaining % SECOND_MS || SECOND_MS);
  }

  function tick() {
    const { runningSince } = state;
    const now = Date.now();
    const session = current(now);
    if (!session || runningSince === undefined) return;
    remaining = remainingMs(session);
    const timeUp = remaining <= 0;
    // A clock set back counts from its new time
    if (timeUp || now < runningSince || now - runningSince >= SAVE_INTERVAL_MS) {
      saveSession(session);
      update({ session, runningSince: now });
      // The full step is now in the state, so no later tick gets here for it
      if (timeUp) onTimeUp();
      return;
    }
    schedule();
    listeners.forEach((listener) => listener());
  }

  /** Counts the time so far, applies `change`, saves, and runs or pauses */
  function commit(
    running: boolean,
    change?: (session: PracticeSession) => PracticeSession
  ): PracticeSession | undefined {
    if (closeExpired()) return undefined;
    const now = Date.now();
    const counted = current(now);
    if (!counted) return undefined;
    const session = change ? change(counted) : counted;
    if (change) openedAt = performance.now();
    if (change || running) untouched = false;
    saveSession(session);
    update({
      session,
      runningSince: running ? now : undefined,
      stepsOpened: state.stepsOpened + (change ? 1 : 0),
    });
    return session;
  }

  /**
   * Adds the session's time to the log and forgets it. The session is not saved
   * first: `closeSession` skips one that another tab has already closed, and
   * saving would bring it back and count its time twice.
   */
  function close(done: boolean) {
    const today = new Date();
    const session = current(today.getTime());
    if (!session) return;
    closeSession(session, done, today);
    update({ session: undefined, runningSince: undefined, log: loadLog(today) });
  }

  const isExpired = () => state.session !== undefined && state.session.date < dateKey(new Date());

  /** Closes a paused session once its date has passed, so a new day is not logged to it */
  function closeExpired(): boolean {
    if (isRunning() || !isExpired()) return false;
    close(false);
    return true;
  }

  /** Takes what storage holds, paused. Nothing is saved or closed here */
  function adopt(session: PracticeSession | undefined) {
    untouched = true;
    update({ session, runningSince: undefined, stepsOpened: 0, log: loadLog(new Date()) });
  }

  function handleStorage(event: StorageEvent) {
    // The key is null when the whole storage was cleared
    if (event.key === null || event.key === SESSION_STORAGE_KEY) {
      adopt(parseSession(event.newValue));
    } else if (event.key === LOG_STORAGE_KEY) {
      update({ log: loadLog(new Date()) });
    }
  }

  function handleVisibility() {
    if (document.visibilityState === 'hidden') {
      // A phone may close a hidden tab without a pagehide event
      if (isRunning()) commit(true);
      return;
    }
    if (!isExpired()) return;
    // A step still in progress goes on past midnight. One that ran out while nobody
    // looked is over. Nothing is saved first: another tab may have closed the session
    const session = current(Date.now());
    if (session && isRunning() && remainingMs(session) > 0) return;
    close(false);
  }

  /** Leaving the site pauses, so a page the browser restores is paused like a reloaded one */
  function handlePageHide() {
    if (isRunning()) commit(false);
  }

  /** Storage events do not reach a page kept for the back button */
  function handlePageShow(event: PageTransitionEvent) {
    if (event.persisted) adopt(loadSession(new Date()));
  }

  return {
    getState: () => state,
    /** Milliseconds left in the current step, as of the last tick */
    getRemainingMs: () => remaining,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Starts the clock and the window listeners; returns the function that stops them */
    connect() {
      window.addEventListener('storage', handleStorage);
      window.addEventListener('pagehide', handlePageHide);
      window.addEventListener('pageshow', handlePageShow);
      document.addEventListener('visibilitychange', handleVisibility);
      schedule();
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener('storage', handleStorage);
        window.removeEventListener('pagehide', handlePageHide);
        window.removeEventListener('pageshow', handlePageShow);
        document.removeEventListener('visibilitychange', handleVisibility);
      };
    },
    /** Starts running at once. A session already open is closed first, so its time is kept */
    start(steps: SessionStep[], weekday: Weekday): PracticeSession | undefined {
      if (steps.length === 0) return undefined;
      close(false);
      const now = new Date();
      const session = createSession(now, weekday, steps);
      saveSession(session);
      openedAt = performance.now();
      untouched = false;
      update({ session, runningSince: now.getTime(), stepsOpened: state.stepsOpened + 1 });
      return session;
    },
    /** Whether a step opened so recently that a press on Next or Finish is a double press */
    justOpened: () => performance.now() - openedAt < DOUBLE_PRESS_MS,
    /** Whether the open session was loaded and not yet resumed or opened in this tab */
    isUntouched: () => untouched,
    pause: () => void commit(false),
    resume: () => void commit(true),
    /** Next and back keep a paused step paused. A finished one has no pause, so the clock starts */
    next: () => commit(isRunning() || remaining <= 0, nextStep),
    back: () => commit(isRunning() || remaining <= 0, previousStep),
    reopen: () => commit(isRunning(), (session) => session),
    /** Marks the date done, unless the session was left paused on an earlier date */
    finish() {
      if (!closeExpired()) close(true);
    },
    end: () => close(false),
  };
}
