import { describe, expect, it } from 'vitest';
import {
  addElapsed,
  createSession,
  nextStep,
  parseSession,
  previousStep,
  remainingMs,
  totalSpent,
} from './session';
import type { SessionStep } from './types';

const step = (kind: SessionStep['kind'], minutes: number): SessionStep => ({
  kind,
  minutes,
  title: 'Title',
  instruction: 'Play it',
  page: 'caged',
  search: '?key=G',
});

const SESSION = createSession(new Date(2026, 11, 26, 23, 59), 0, [
  step('warmup', 1),
  step('caged', 2),
]);

describe('session', () => {
  it('starts at the first step with nothing practiced', () => {
    expect(SESSION).toMatchObject({ date: '2026-12-26', weekday: 0, index: 0, spent: [0, 0] });
    expect(remainingMs(SESSION)).toBe(60_000);
  });

  it('counts time in the current step up to its length', () => {
    const second = nextStep(addElapsed(SESSION, 20_000));
    const full = addElapsed(second, 500_000);
    expect(full.spent).toEqual([20_000, 120_000]);
    expect(remainingMs(full)).toBe(0);
    expect(totalSpent(full)).toBe(140_000);
    expect(addElapsed(full, 1000)).toBe(full);
    expect(remainingMs(previousStep(full))).toBe(40_000);
  });

  it('ignores time that runs backwards', () => {
    expect(addElapsed(SESSION, -5000)).toBe(SESSION);
    expect(addElapsed(SESSION, NaN)).toBe(SESSION);
  });

  it('moves one step at a time and stays within its steps', () => {
    const three = createSession(new Date(2026, 11, 26), 0, [...SESSION.steps, step('find', 1)]);
    expect(nextStep(three).index).toBe(1);
    expect(nextStep(nextStep(three)).index).toBe(2);
    expect(previousStep(nextStep(nextStep(three))).index).toBe(1);
    expect(previousStep(SESSION).index).toBe(0);
    expect(nextStep(nextStep(SESSION)).index).toBe(1);
  });
});

describe('parseSession', () => {
  it('reads back a stored session', () => {
    const session = nextStep(addElapsed(SESSION, 1234.5));
    expect(parseSession(JSON.stringify(session))).toEqual(session);
  });

  it('rejects text that is not a session', () => {
    for (const json of [null, '', '{', 'null', '[]', '7', '{}']) {
      expect(parseSession(json), String(json)).toBeUndefined();
    }
  });

  it.each([
    { date: '2026-02-30' },
    { weekday: 7 },
    { index: 2 },
    { index: 0.5 },
    { index: -1 },
    { steps: [], spent: [] },
    { steps: [null, null] },
    { spent: [0] },
    { spent: [0, -1] },
    { spent: [0, '5'] },
    { spent: [60_001, 0] },
  ])('rejects a session with %j', (change) => {
    expect(parseSession(JSON.stringify({ ...SESSION, ...change }))).toBeUndefined();
  });

  it.each([
    { kind: 'polka' },
    { minutes: 0 },
    { minutes: '5' },
    { title: undefined },
    { instruction: 5 },
    { page: 'https://example.com' },
    { page: undefined },
    { search: undefined },
    { search: { key: 'G' } },
    { search: '../caged/' },
  ])('rejects a step with %j', (change) => {
    const steps = [{ ...SESSION.steps[0], ...change }, SESSION.steps[1]];
    expect(parseSession(JSON.stringify({ ...SESSION, steps }))).toBeUndefined();
  });
});
