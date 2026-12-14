import { describe, expect, it } from 'vitest';
import { parseFretCount } from './fretCount';

describe('parseFretCount', () => {
  it('reads each count the menu offers', () => {
    expect(parseFretCount('21')).toBe(21);
    expect(parseFretCount('22')).toBe(22);
    expect(parseFretCount('24')).toBe(24);
  });

  it('falls back to 21 frets for anything else', () => {
    expect(parseFretCount(null)).toBe(21);
    expect(parseFretCount('23')).toBe(21);
    expect(parseFretCount('24.0')).toBe(21);
    expect(parseFretCount('')).toBe(21);
  });
});
