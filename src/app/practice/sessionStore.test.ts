import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSession } from './session';
import { createSessionStore, type SessionStore } from './sessionStore';
import { closeSession, loadLog, loadSession, saveSession } from './storage';
import type { SessionStep } from './types';

const step = (title: string, minutes: number): SessionStep => ({
  kind: 'warmup',
  minutes,
  title,
  instruction: 'Play it',
  page: 'metronome',
  search: '',
});
const STEPS = [step('One', 1), step('Two', 2), step('Three', 1)];
const SESSION_KEY = 'guitar-app-practice-session';

const onTimeUp = vi.fn();
let disconnects: (() => void)[] = [];

function openTab(): SessionStore {
  const store = createSessionStore(onTimeUp);
  disconnects.push(store.connect());
  return store;
}

/** Tells this tab what another tab just did to the stored session */
const sessionChangedElsewhere = () =>
  window.dispatchEvent(
    new StorageEvent('storage', { key: SESSION_KEY, newValue: localStorage.getItem(SESSION_KEY) })
  );

const showTab = (visibility: DocumentVisibilityState) => {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(visibility);
  document.dispatchEvent(new Event('visibilitychange'));
};

const storedSpent = () => loadSession(new Date())?.spent;

beforeEach(() => {
  localStorage.clear();
  onTimeUp.mockClear();
  vi.useFakeTimers({ now: new Date(2026, 5, 10, 12) });
});

afterEach(() => {
  disconnects.forEach((disconnect) => disconnect());
  disconnects = [];
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('clock', () => {
  it('counts down only while running', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.advanceTimersByTime(10_000);
    expect(store.getRemainingMs()).toBe(50_000);
    store.pause();
    vi.advanceTimersByTime(10_000);
    expect(store.getRemainingMs()).toBe(50_000);
    store.resume();
    vi.advanceTimersByTime(1000);
    expect(store.getRemainingMs()).toBe(49_000);
  });

  it('counts the real time when a background tab is throttled', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.setSystemTime(Date.now() + 30_000);
    vi.advanceTimersByTime(1000);
    expect(store.getRemainingMs()).toBe(29_000);
  });

  it('keeps counting after the clock is set back', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.setSystemTime(Date.now() - 3_600_000);
    vi.advanceTimersByTime(1000);
    vi.advanceTimersByTime(10_000);
    expect(store.getRemainingMs()).toBe(50_000);
  });

  it('changes its state on a save and not on each tick', () => {
    const store = openTab();
    store.start(STEPS, 2);
    const state = store.getState();
    vi.advanceTimersByTime(4000);
    expect(store.getState()).toBe(state);
    expect(storedSpent()).toEqual([0, 0, 0]);
    vi.advanceTimersByTime(1000);
    expect(storedSpent()).toEqual([5000, 0, 0]);
  });

  it('reports the end of a step once, also after going back to it or reloading', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.advanceTimersByTime(90_000);
    expect(store.getRemainingMs()).toBe(0);
    expect(store.getState().session?.index).toBe(0);
    store.next();
    vi.advanceTimersByTime(5000);
    store.back();
    vi.advanceTimersByTime(5000);
    expect(store.getRemainingMs()).toBe(0);
    const reloaded = openTab();
    reloaded.resume();
    vi.advanceTimersByTime(5000);
    expect(onTimeUp).toHaveBeenCalledTimes(1);
  });

  it('keeps a paused step paused on next, and runs after a finished one', () => {
    const store = openTab();
    store.start(STEPS, 2);
    store.pause();
    store.next();
    expect(store.getState().runningSince).toBeUndefined();
    store.resume();
    vi.advanceTimersByTime(120_000);
    const reloaded = openTab();
    reloaded.next();
    expect(reloaded.getState().runningSince).toBeDefined();
  });
});

describe('closing', () => {
  it('logs the time to the moment of closing', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.setSystemTime(Date.now() + 7300);
    store.finish();
    expect(store.getState()).toMatchObject({
      session: undefined,
      log: [{ date: '2026-06-10', spent: 7300, done: true }],
    });
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('keeps the time of an open session when another starts', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.advanceTimersByTime(8000);
    store.start(STEPS, 3);
    expect(store.getState().log).toEqual([{ date: '2026-06-10', spent: 8000, done: false }]);
    expect(store.getState().session).toMatchObject({ weekday: 3, spent: [0, 0, 0] });
  });

  it('starts nothing without steps', () => {
    const store = openTab();
    store.start([], 2);
    expect(store.getState().session).toBeUndefined();
  });
});

describe('reload', () => {
  it('returns paused at the same step with the time up to the reload', () => {
    const store = openTab();
    store.start(STEPS, 2);
    store.next();
    vi.setSystemTime(Date.now() + 3500);
    window.dispatchEvent(new Event('pagehide'));

    const reloaded = openTab();
    expect(reloaded.getState()).toMatchObject({
      session: { index: 1, spent: [0, 3500, 0] },
      runningSince: undefined,
      stepsOpened: 0,
    });
    vi.advanceTimersByTime(10_000);
    expect(reloaded.getRemainingMs()).toBe(116_500);
  });

  it('saves when the tab is hidden and keeps running', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.setSystemTime(Date.now() + 2500);
    showTab('hidden');
    expect(storedSpent()).toEqual([2500, 0, 0]);
    expect(store.getState().runningSince).toBeDefined();
  });
});

describe('midnight', () => {
  beforeEach(() => vi.setSystemTime(new Date(2026, 5, 10, 23, 59, 40)));

  it('continues a running session and logs it once, for the date it started', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.advanceTimersByTime(30_000);
    showTab('hidden');
    showTab('visible');
    vi.advanceTimersByTime(10_000);
    expect(store.getRemainingMs()).toBe(20_000);

    store.finish();
    const once = [{ date: '2026-06-10', spent: 40_000, done: true }];
    expect(store.getState().log).toEqual(once);
    expect(openTab().getState()).toMatchObject({ session: undefined, log: once });
  });

  it('logs it once when a second tab opens after midnight', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.advanceTimersByTime(30_000);
    const second = openTab();
    // Closed before the storage event reaches the first tab
    store.finish();
    sessionChangedElsewhere();
    expect(second.getState().session).toBeUndefined();
    expect(loadLog(new Date()).map((entry) => entry.spent)).toEqual([30_000]);
  });

  it('closes a session left running overnight, so the new day is not logged to it', () => {
    const store = openTab();
    store.start(STEPS, 2);
    showTab('hidden');
    vi.setSystemTime(new Date(2026, 5, 11, 9));
    showTab('visible');
    const night = { date: '2026-06-10', spent: 60_000, done: false };
    expect(store.getState()).toMatchObject({ session: undefined, log: [night] });

    store.start(STEPS, 3);
    store.finish();
    expect(store.getState().log).toEqual([night, { date: '2026-06-11', spent: 0, done: true }]);
  });

  it('does not count the time again when another tab closed the session first', () => {
    const store = openTab();
    const session = store.start(STEPS, 2)!;
    showTab('hidden');
    vi.setSystemTime(new Date(2026, 5, 11, 9));
    // The storage event has not reached this tab yet
    closeSession({ ...session, spent: [60_000, 0, 0] }, false, new Date());
    showTab('visible');
    expect(store.getState()).toMatchObject({
      session: undefined,
      log: [{ date: '2026-06-10', spent: 60_000, done: false }],
    });
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('closes a paused session after midnight in a tab that stays visible', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.advanceTimersByTime(5000);
    store.pause();
    vi.advanceTimersByTime(10_000);
    expect(store.getState().session).toBeDefined();
    vi.advanceTimersByTime(240_000);
    expect(store.getState()).toMatchObject({
      session: undefined,
      log: [{ date: '2026-06-10', spent: 5000, done: false }],
    });
  });

  it.each(['resume', 'next', 'back', 'reopen', 'finish'] as const)(
    'closes a paused session from an earlier date on %s, not done',
    (action) => {
      const store = openTab();
      store.start(STEPS, 2);
      vi.advanceTimersByTime(5000);
      store.pause();
      // The computer slept, so no timer has run
      vi.setSystemTime(new Date(2026, 5, 11, 9));
      store[action]();
      expect(store.getState()).toMatchObject({
        session: undefined,
        log: [{ date: '2026-06-10', spent: 5000, done: false }],
      });
    }
  );

  it('leaves a session running in another tab open past midnight', () => {
    const steps = [step('Long', 10)];
    saveSession(createSession(new Date(), 2, steps));
    const paused = openTab();
    // A hidden tab may save only once a minute
    for (let minute = 1; minute <= 5; minute++) {
      vi.advanceTimersByTime(60_000);
      saveSession({ ...createSession(new Date(2026, 5, 10), 2, steps), spent: [minute * 60_000] });
      sessionChangedElsewhere();
    }
    expect(paused.getState()).toMatchObject({ session: { spent: [300_000] }, log: [] });
  });

  it('logs a paused session once when the tab is seen the next day', () => {
    const store = openTab();
    store.start(STEPS, 2);
    vi.advanceTimersByTime(5000);
    store.pause();
    showTab('hidden');
    vi.setSystemTime(new Date(2026, 5, 11, 9));
    showTab('visible');
    showTab('hidden');
    showTab('visible');
    expect(store.getState()).toMatchObject({
      session: undefined,
      log: [{ date: '2026-06-10', spent: 5000, done: false }],
    });
  });
});

describe('another tab', () => {
  it('takes a changed session, paused', () => {
    const store = openTab();
    const session = store.start(STEPS, 2)!;
    saveSession({ ...session, index: 2, spent: [1000, 0, 500] });
    sessionChangedElsewhere();
    vi.advanceTimersByTime(20_000);
    expect(store.getState()).toMatchObject({
      session: { index: 2, spent: [1000, 0, 500] },
      runningSince: undefined,
      stepsOpened: 0,
    });
    expect(store.getRemainingMs()).toBe(59_500);
  });

  it('drops a session closed there without saving or counting it again', () => {
    const store = openTab();
    const session = store.start(STEPS, 2)!;
    vi.advanceTimersByTime(5000);
    closeSession({ ...session, spent: [5000, 0, 0] }, true, new Date());
    sessionChangedElsewhere();
    vi.advanceTimersByTime(20_000);
    window.dispatchEvent(new Event('pagehide'));
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
    expect(store.getState()).toMatchObject({
      session: undefined,
      log: [{ date: '2026-06-10', spent: 5000, done: true }],
    });
  });

  it('ignores a change to other stored data', () => {
    const store = openTab();
    store.start(STEPS, 2);
    window.dispatchEvent(new StorageEvent('storage', { key: 'guitar-app-theme' }));
    expect(store.getState().runningSince).toBeDefined();
  });
});
