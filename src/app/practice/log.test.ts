import { describe, expect, it } from 'vitest';
import { addToLog, parseLog, pruneLog, weekTotals } from './log';

const entry = (date: string, spent = 1000, done = false) => ({ date, spent, done });

describe('addToLog', () => {
  it('merges into the entry of the date and keeps it done', () => {
    const finished = addToLog([entry('2026-12-25')], entry('2026-12-26', 500, true));
    expect(addToLog(finished, entry('2026-12-26', 200))).toEqual([
      entry('2026-12-25'),
      entry('2026-12-26', 700, true),
    ]);
  });

  it('adds no entry for a session without time, unless it was finished', () => {
    expect(addToLog([], entry('2026-12-26', 0))).toEqual([]);
    expect(addToLog([], entry('2026-12-26', 0, true))).toHaveLength(1);
  });
});

describe('pruneLog', () => {
  it('keeps 60 days across a new year', () => {
    const log = ['2026-11-16', '2026-11-17', '2027-01-15'].map((date) => entry(date));
    expect(pruneLog(log, new Date(2027, 0, 15)).map(({ date }) => date)).toEqual([
      '2026-11-17',
      '2027-01-15',
    ]);
  });
});

describe('weekTotals', () => {
  it('counts Monday to Sunday only', () => {
    const log = [
      entry('2026-12-27', 1, true),
      entry('2026-12-28', 10, true),
      entry('2026-12-30', 100),
      entry('2027-01-03', 1000, true),
      entry('2027-01-04', 10_000, true),
    ];
    expect(weekTotals(log, new Date(2027, 0, 1))).toEqual({
      spent: 1110,
      doneDates: ['2026-12-28', '2027-01-03'],
    });
  });
});

describe('parseLog', () => {
  it('drops entries that are not valid and merges repeated dates', () => {
    const valid = entry('2026-12-26', 5, true);
    const stored = [
      null,
      'x',
      valid,
      entry('2026-02-30'),
      { ...valid, spent: -1 },
      { ...valid, spent: '5' },
      { date: '2026-12-25', spent: 5 },
      entry('2026-12-26', 6),
    ];
    expect(parseLog(JSON.stringify(stored))).toEqual([entry('2026-12-26', 11, true)]);
  });

  it('reads anything else as empty', () => {
    for (const json of [null, '', '{', 'null', '{}', '5']) expect(parseLog(json)).toEqual([]);
  });
});
