import { describe, it, expect } from 'vitest';
import { getPentatonicIntervals } from './chordUtils';

describe('chordUtils', () => {
  describe('getPentatonicIntervals', () => {
    it('should return major pentatonic intervals', () => {
      const result = getPentatonicIntervals('major');
      expect(result).toEqual([0, 2, 4, 7, 9]);
    });

    it('should return minor pentatonic intervals', () => {
      const result = getPentatonicIntervals('minor');
      expect(result).toEqual([0, 3, 5, 7, 10]);
    });

    it('should return array of 5 numbers for major', () => {
      const result = getPentatonicIntervals('major');
      expect(result).toHaveLength(5);
      expect(result.every((n) => typeof n === 'number')).toBe(true);
    });

    it('should return array of 5 numbers for minor', () => {
      const result = getPentatonicIntervals('minor');
      expect(result).toHaveLength(5);
      expect(result.every((n) => typeof n === 'number')).toBe(true);
    });

    it('should return intervals between 0 and 11', () => {
      const major = getPentatonicIntervals('major');
      const minor = getPentatonicIntervals('minor');

      [...major, ...minor].forEach((interval) => {
        expect(interval).toBeGreaterThanOrEqual(0);
        expect(interval).toBeLessThan(12);
      });
    });
  });
});
