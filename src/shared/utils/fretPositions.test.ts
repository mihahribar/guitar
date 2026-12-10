import { describe, it, expect } from 'vitest';
import { centerFret, coverageMap, fretKey, fretSpan, nearest } from './fretPositions';

describe('fretKey', () => {
  it('joins string and fret', () => {
    expect(fretKey(2, 13)).toBe('2-13');
  });
});

describe('fretSpan', () => {
  it('spans the lowest to the highest fret', () => {
    expect(fretSpan([5, 3, 8, 3])).toEqual([3, 8]);
  });

  it('is undefined for no frets', () => {
    expect(fretSpan([])).toBeUndefined();
  });
});

describe('centerFret', () => {
  it('is the middle of the range', () => {
    expect(centerFret([3, 8])).toBe(5.5);
    expect(centerFret(undefined)).toBeUndefined();
  });
});

describe('nearest', () => {
  const at = (n: number) => n;

  it('picks the item closest to the target', () => {
    expect(nearest([0, 5, 12], at, 7)).toBe(5);
    expect(nearest([0, 5, 12], at, 10)).toBe(12);
  });

  it('keeps the first of equals', () => {
    expect(nearest([3, 7], at, 5)).toBe(3);
  });

  it('is undefined for no items', () => {
    expect(nearest([], at, 5)).toBeUndefined();
  });
});

describe('coverageMap', () => {
  const pattern = (id: number, ...frets: number[]) => ({
    id,
    notes: frets.map((fret) => ({ stringIndex: 0, fret })),
  });

  it('lists each covering id once, in numeric order', () => {
    const map = coverageMap([pattern(2, 3, 5), pattern(0, 5, 7), pattern(2, 5)], (p) => p.id);
    expect(map.get('0-3')).toEqual([2]);
    expect(map.get('0-5')).toEqual([0, 2]);
    expect(map.get('0-7')).toEqual([0]);
    expect(map.has('0-4')).toBe(false);
  });
});
