import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildPlan } from './plan';
import { addElapsed, createSession } from './session';
import { closeSession, loadLog, loadPlan, loadSession, savePlan, saveSession } from './storage';

const FRIDAY = new Date(2026, 11, 25, 23, 50);
const SATURDAY = new Date(2026, 11, 26, 0, 5);

const SESSION = addElapsed(
  createSession(FRIDAY, 0, [
    { kind: 'caged', minutes: 5, title: 'T', instruction: 'I', page: 'caged', search: '' },
  ]),
  90_000
);

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('plan storage', () => {
  it('round-trips a plan and reads anything else as none', () => {
    expect(loadPlan()).toBeUndefined();
    const plan = buildPlan({
      type: 'shredder',
      goal: 'neck',
      topics: ['caged', 'triads'],
      weekdays: [1, 6],
      minutes: 45,
    });
    savePlan(plan);
    expect(loadPlan()).toEqual(plan);
    localStorage.setItem('guitar-app-practice-plan', '{"type":"open"}');
    expect(loadPlan()).toBeUndefined();
  });
});

describe('session storage', () => {
  it('keeps a session for the rest of its day', () => {
    saveSession(SESSION);
    expect(loadSession(FRIDAY)).toEqual(SESSION);
    expect(loadLog(FRIDAY)).toEqual([]);
  });

  it('moves an expired session into the log under its own date, once', () => {
    saveSession(SESSION);
    expect(loadSession(SATURDAY)).toBeUndefined();
    expect(loadSession(SATURDAY)).toBeUndefined();
    const log = [{ date: '2026-12-25', spent: 90_000, done: false }];
    expect(loadLog(SATURDAY)).toEqual(log);
    expect(loadLog(SATURDAY)).toEqual(log);
  });

  it('leaves a session that runs past midnight alone when the log is loaded', () => {
    for (const ms of [0, 60_000, 120_000]) {
      saveSession(addElapsed(SESSION, ms));
      expect(loadLog(SATURDAY)).toEqual([]);
    }
    const last = addElapsed(SESSION, 120_000);
    closeSession(last, true, SATURDAY);
    expect(loadLog(SATURDAY)).toEqual([{ date: '2026-12-25', spent: 210_000, done: true }]);
  });

  it('counts a session once when two tabs close it', () => {
    saveSession(SESSION);
    closeSession(SESSION, true, FRIDAY);
    closeSession(SESSION, false, FRIDAY);
    expect(loadLog(FRIDAY)).toEqual([{ date: '2026-12-25', spent: 90_000, done: true }]);
  });

  it("leaves the next day's session alone when a tab closes the old one", () => {
    const next = { ...SESSION, date: '2026-12-26' };
    saveSession(next);
    closeSession(SESSION, false, SATURDAY);
    expect(loadSession(SATURDAY)).toEqual(next);
    expect(loadLog(SATURDAY)).toEqual([]);
  });

  it('keeps a session dated ahead, after the clock or time zone moved back', () => {
    const ahead = { ...SESSION, date: '2026-12-26' };
    saveSession(ahead);
    expect(loadSession(FRIDAY)).toEqual(ahead);
    expect(loadLog(FRIDAY)).toEqual([]);
  });

  it('drops old entries when it stores the log and when it loads it', () => {
    const old = { date: '2026-10-01', spent: 1, done: true };
    localStorage.setItem('guitar-app-practice-log', JSON.stringify([old]));
    expect(loadLog(FRIDAY)).toEqual([]);
    saveSession(SESSION);
    closeSession(SESSION, false, FRIDAY);
    expect(localStorage.getItem('guitar-app-practice-log')).not.toContain('2026-10-01');
  });

  it('keeps an expired session when the log cannot be written, and counts it once later', () => {
    saveSession(SESSION);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    expect(loadSession(SATURDAY)).toBeUndefined();
    setItem.mockRestore();
    expect(loadSession(SATURDAY)).toBeUndefined();
    expect(loadSession(SATURDAY)).toBeUndefined();
    expect(loadLog(SATURDAY)[0].spent).toBe(90_000);
  });

  it('closes a finished session', () => {
    saveSession(SESSION);
    closeSession(SESSION, true, FRIDAY);
    expect(loadSession(FRIDAY)).toBeUndefined();
    expect(loadLog(FRIDAY)).toEqual([{ date: '2026-12-25', spent: 90_000, done: true }]);
  });
});

it('never throws when storage is blocked', () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error('blocked');
    });
  }
  saveSession(SESSION);
  closeSession(SESSION, true, FRIDAY);
  expect(loadPlan()).toBeUndefined();
  expect(loadSession(FRIDAY)).toBeUndefined();
  expect(loadLog(FRIDAY)).toEqual([]);
});
