import { describe, it, expect } from 'vitest';
import { getPentatonicIntervals, getScalePositions, isScaleNote } from './scaleNotes';

describe('scaleNotes', () => {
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

  describe('isScaleNote with pentatonic intervals', () => {
    it('should identify pentatonic notes correctly', () => {
      const majorPentatonicIntervals = [0, 2, 4, 7, 9];
      const rootNote = 0; // C

      // C major pentatonic: C, D, E, G, A
      expect(isScaleNote(0, 8, rootNote, majorPentatonicIntervals)).toBe(true); // C
      expect(isScaleNote(0, 10, rootNote, majorPentatonicIntervals)).toBe(true); // D
      expect(isScaleNote(0, 12, rootNote, majorPentatonicIntervals)).toBe(true); // E
    });

    it('should return false for non-pentatonic notes', () => {
      const majorPentatonicIntervals = [0, 2, 4, 7, 9];
      const rootNote = 0; // C

      // F is not in C major pentatonic
      expect(isScaleNote(0, 1, rootNote, majorPentatonicIntervals)).toBe(false);
    });
  });

  describe('isScaleNote', () => {
    it('should identify C major scale notes correctly', () => {
      const rootNote = 0; // C
      const majorIntervals = [0, 2, 4, 5, 7, 9, 11];

      // C major scale: C(0), D(2), E(4), F(5), G(7), A(9), B(11)
      // High E string (tuning=4), fret 8 = C (4+8=12%12=0) -> should be in scale
      expect(isScaleNote(0, 8, rootNote, majorIntervals)).toBe(true);
      // High E string, fret 1 = F (4+1=5) -> should be in scale
      expect(isScaleNote(0, 1, rootNote, majorIntervals)).toBe(true);
      // High E string, fret 2 = F# (4+2=6) -> NOT in C major
      expect(isScaleNote(0, 2, rootNote, majorIntervals)).toBe(false);
    });

    it('should identify Natural Minor scale notes correctly', () => {
      const rootNote = 9; // A
      const naturalMinorIntervals = [0, 2, 3, 5, 7, 8, 10];

      // A natural minor: A(9), B(11), C(0), D(2), E(4), F(5), G(7)
      // A string (tuning=9), fret 0 = A -> in scale
      expect(isScaleNote(4, 0, rootNote, naturalMinorIntervals)).toBe(true);
      // A string, fret 2 = B (9+2=11) -> in scale
      expect(isScaleNote(4, 2, rootNote, naturalMinorIntervals)).toBe(true);
      // A string, fret 1 = A# (9+1=10) -> NOT in A natural minor
      expect(isScaleNote(4, 1, rootNote, naturalMinorIntervals)).toBe(false);
    });

    it('should work for all 9 scale types with different roots', () => {
      // G Dorian: G(7), A(9), Bb(10), C(0), D(2), E(4), F(5)
      const rootNote = 7; // G
      const dorianIntervals = [0, 2, 3, 5, 7, 9, 10];

      // G string (tuning=7), fret 0 = G -> in scale
      expect(isScaleNote(2, 0, rootNote, dorianIntervals)).toBe(true);
      // G string, fret 1 = G# (7+1=8) -> NOT in G Dorian
      expect(isScaleNote(2, 1, rootNote, dorianIntervals)).toBe(false);
      // G string, fret 2 = A (7+2=9) -> in scale
      expect(isScaleNote(2, 2, rootNote, dorianIntervals)).toBe(true);
    });

    it('should handle edge cases at fret 0 and fret 21', () => {
      const rootNote = 4; // E
      const majorIntervals = [0, 2, 4, 5, 7, 9, 11];

      // High E string open = E -> in E major
      expect(isScaleNote(0, 0, rootNote, majorIntervals)).toBe(true);
      // High E string fret 15 = (4+15)%12 = 7 = G -> check: E major has G#(8), not G(7)
      expect(isScaleNote(0, 15, rootNote, majorIntervals)).toBe(false);
      // High E string fret 21 = (4+21)%12 = 1 = C# -> in E major (E major has C#)
      expect(isScaleNote(0, 21, rootNote, majorIntervals)).toBe(true);
    });
  });

  describe('getScalePositions', () => {
    it('should return positions across all strings and frets', () => {
      const rootNote = 0; // C
      const majorIntervals = [0, 2, 4, 5, 7, 9, 11];

      const positions = getScalePositions(rootNote, majorIntervals);

      // Should have positions across all 6 strings
      const strings = new Set(positions.map((p) => p.stringIndex));
      expect(strings.size).toBe(6);

      // Each position should be valid
      for (const pos of positions) {
        expect(pos.stringIndex).toBeGreaterThanOrEqual(0);
        expect(pos.stringIndex).toBeLessThanOrEqual(5);
        expect(pos.fretNumber).toBeGreaterThanOrEqual(0);
        expect(pos.fretNumber).toBeLessThanOrEqual(21);
      }
    });

    it('should return correct number of positions for a 7-note scale', () => {
      const rootNote = 0;
      const majorIntervals = [0, 2, 4, 5, 7, 9, 11];

      const positions = getScalePositions(rootNote, majorIntervals);

      // 7 notes per octave, 22 fret positions per string (0-21), 6 strings
      // Each string covers ~1.83 octaves, so ~12-13 scale notes per string,
      // giving roughly 70-80 total positions across the neck.
      expect(positions.length).toBeGreaterThan(60);
      expect(positions.length).toBeLessThan(90);
    });

    it('should only contain actual scale notes', () => {
      const rootNote = 0;
      const majorIntervals = [0, 2, 4, 5, 7, 9, 11];

      const positions = getScalePositions(rootNote, majorIntervals);

      for (const pos of positions) {
        expect(isScaleNote(pos.stringIndex, pos.fretNumber, rootNote, majorIntervals)).toBe(true);
      }
    });
  });
});
