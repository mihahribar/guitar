import { describe, expect, it } from 'vitest';
import { buildPlan } from './plan';
import { encodePlan } from './planUrl';
import { createSession } from './session';
import type { SessionStep } from './types';
import { isTomorrow, minutesThisWeek, offeredPlan, weekRows } from './weekView';

const plan = buildPlan({
  type: 'open',
  goal: 'songs',
  topics: ['chords'],
  weekdays: [0, 2],
  minutes: 15,
});
const other = { ...plan, goal: 'neck' as const };
const link = encodePlan(plan).toString();
/** A Wednesday */
const TODAY = new Date(2026, 5, 10);
const MINUTE = 60_000;

describe('week view', () => {
  it('marks today, the practice days and the finished ones, rest days included', () => {
    const rows = weekRows(plan, TODAY, [
      { date: '2026-06-09', spent: MINUTE, done: true },
      { date: '2026-06-08', spent: MINUTE, done: false },
      { date: '2026-06-03', spent: MINUTE, done: true },
    ]);
    expect(rows.map(({ day }) => Boolean(day)).slice(0, 4)).toEqual([true, false, true, false]);
    expect(rows.flatMap(({ isDone, weekday }) => (isDone ? weekday : []))).toEqual([1]);
    expect(rows.flatMap(({ isToday, weekday }) => (isToday ? weekday : []))).toEqual([2]);
  });

  it('adds the open session to the minutes of the week', () => {
    const step = { kind: 'warmup', minutes: 5 } as SessionStep;
    const session = { ...createSession(TODAY, 0, [step]), spent: [2.5 * MINUTE] };
    const log = [
      { date: '2026-06-10', spent: 4.6 * MINUTE, done: true },
      { date: '2026-06-01', spent: 30 * MINUTE, done: true },
    ];
    expect(minutesThisWeek(log, session, TODAY)).toBe(7);
    expect(minutesThisWeek(log, undefined, TODAY)).toBe(4);
  });

  it('counts Monday as the day after Sunday', () => {
    expect(isTomorrow(0, new Date(2026, 5, 14))).toBe(true);
    expect(isTomorrow(0, TODAY)).toBe(false);
  });
});

describe('offeredPlan', () => {
  it('offers a plan that is not the saved one', () => {
    expect(offeredPlan(link, undefined, false)).toEqual(plan);
    expect(offeredPlan(link, other, false)).toEqual(plan);
  });

  it('asks nothing for the saved plan, a broken link, or an address the page wrote', () => {
    expect(offeredPlan(link, plan, false)).toBeUndefined();
    expect(offeredPlan('?type=open&mon=nothing', other, false)).toBeUndefined();
    expect(offeredPlan(link, other, true)).toBeUndefined();
  });
});
