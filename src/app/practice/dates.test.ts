import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addDays,
  dateKey,
  isDateKey,
  nextPracticeDay,
  weekDates,
  weekdayOf,
  weekNumber,
} from './dates';
import { buildPlan } from './plan';
import type { Weekday } from './types';

const planOn = (weekdays: Weekday[]) =>
  buildPlan({ type: 'open', goal: 'songs', topics: ['caged'], weekdays, minutes: 15 });

describe('dateKey', () => {
  it('uses the local date at both ends of a day', () => {
    expect(dateKey(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05');
    expect(dateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('isDateKey', () => {
  it('accepts real dates only', () => {
    expect(isDateKey('2028-02-29')).toBe(true);
    for (const value of ['2026-02-29', '2026-13-01', '2026-1-5', 'today', '', null, 20260105]) {
      expect(isDateKey(value), String(value)).toBe(false);
    }
  });
});

describe('weeks', () => {
  it('starts the week on Monday', () => {
    expect(weekdayOf(new Date(2026, 11, 21))).toBe(0);
    expect(weekdayOf(new Date(2026, 11, 27))).toBe(6);
  });

  it('spans a new year', () => {
    const week = [
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ];
    expect(weekDates(new Date(2026, 11, 28))).toEqual(week);
    expect(weekDates(new Date(2027, 0, 3, 23, 59))).toEqual(week);
    expect(weekNumber(new Date(2027, 0, 3))).toBe(weekNumber(new Date(2026, 11, 28)));
    expect(weekNumber(new Date(2027, 0, 4))).toBe(weekNumber(new Date(2026, 11, 28)) + 1);
  });
});

describe.each(['Europe/Ljubljana', 'America/New_York', 'Pacific/Auckland'])(
  'daylight saving in %s',
  (zone) => {
    beforeEach(() => {
      vi.stubEnv('TZ', zone);
    });
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it('counts every calendar day of a year once', () => {
      const offsets = new Set([0, 6].map((month) => new Date(2026, month, 1).getTimezoneOffset()));
      expect(offsets.size, 'the zone changes its clocks').toBe(2);

      const monday = new Date(2026, 0, 5);
      for (let day = 0; day < 364; day++) {
        for (const hour of [0, 12, 23]) {
          const date = new Date(2026, 0, 5 + day, hour, 30);
          expect(weekdayOf(date)).toBe(day % 7);
          expect(weekNumber(date)).toBe(weekNumber(monday) + Math.floor(day / 7));
          expect(weekDates(date)[day % 7]).toBe(dateKey(date));
          expect(new Set(weekDates(date)).size).toBe(7);
          expect(weekdayOf(addDays(date, 1))).toBe((day + 1) % 7);
        }
      }
    });
  }
);

describe('nextPracticeDay', () => {
  const wednesday = new Date(2026, 11, 23);

  it('finds the next day after the date', () => {
    expect(nextPracticeDay(planOn([0, 2, 4]), wednesday).weekday).toBe(4);
  });

  it('wraps to the next week', () => {
    expect(nextPracticeDay(planOn([0, 2]), wednesday).weekday).toBe(0);
    expect(nextPracticeDay(planOn([2]), wednesday).weekday).toBe(2);
  });
});
