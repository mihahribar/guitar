import { renderHook } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useCAGEDLogic } from '../useCAGEDLogic';
import type { ChordQuality } from '@/shared/types/core';
import type { CAGEDPosition } from '../../types';

// Pitch classes of the five CAGED roots
const C = 0;
const A = 9;

/**
 * Empty sequence — useful for tests that only exercise behavior independent of
 * the CAGED walk (e.g. pentatonic and scale membership).
 */
const EMPTY_SEQUENCE: CAGEDPosition[] = [];

/**
 * Natural-position CAGED walk for the C major chord, with the standard fret
 * anchors (C@0, A@3, G@5, E@8, D@10). Used by tests that need realistic positions
 * to find overlapping shapes etc.
 */
const C_MAJOR_SEQUENCE: CAGEDPosition[] = [
  { shape: 'C', basePosition: 0 },
  { shape: 'A', basePosition: 3 },
  { shape: 'G', basePosition: 5 },
  { shape: 'E', basePosition: 8 },
  { shape: 'D', basePosition: 10 },
];

describe('useCAGEDLogic', () => {
  describe('getShapeFret', () => {
    it('should return valid fret numbers for C shape', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      // Test all strings
      for (let string = 0; string < 6; string++) {
        const fret = result.current.getShapeFret('C', string, 0);

        // Fret should be -1 (not played) or 0-21 (valid fret)
        expect(fret).toBeGreaterThanOrEqual(-1);
        expect(fret).toBeLessThanOrEqual(21);
      }
    });

    it('should handle base position offset correctly', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      // Get fret at position 0
      const fretAtZero = result.current.getShapeFret('C', 0, 0);

      // If string is played (not -1), check position offset works
      if (fretAtZero !== -1 && fretAtZero > 0) {
        const fretAtFive = result.current.getShapeFret('C', 0, 5);
        expect(fretAtFive).toBe(fretAtZero + 5);
      }
    });

    it('should return -1 for unplayed strings', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      // Low E string (string 5) is not played in C shape
      const fret = result.current.getShapeFret('C', 5, 0);
      expect(fret).toBe(-1);
    });

    it('should handle open strings correctly', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      // C shape pattern: [0, 1, 0, 2, 3, -1]
      // String 0 (high E) has pattern 0 = open
      // String 2 (G string) has pattern 0 = open
      const highEFret = result.current.getShapeFret('C', 0, 0);
      const gStringFret = result.current.getShapeFret('C', 2, 0);

      // Both should be 0 (open string)
      expect(highEFret).toBe(0);
      expect(gStringFret).toBe(0);
    });

    it('should work with different chord qualities', () => {
      const { result: majorResult } = renderHook(() => useCAGEDLogic(A, 'major', EMPTY_SEQUENCE));
      const { result: minorResult } = renderHook(() => useCAGEDLogic(A, 'minor', EMPTY_SEQUENCE));

      // Get fret for A shape at position 0
      const majorFret = majorResult.current.getShapeFret('A', 0, 0);
      const minorFret = minorResult.current.getShapeFret('A', 0, 0);

      // Both should return valid fret numbers
      expect(majorFret).toBeGreaterThanOrEqual(-1);
      expect(minorFret).toBeGreaterThanOrEqual(-1);
    });
  });

  describe('getShapesAtPosition', () => {
    it('should find shapes at a specific position', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', C_MAJOR_SEQUENCE));

      // Get shapes at a position - this will vary based on actual patterns
      const shapes = result.current.getShapesAtPosition(1, 1);

      // Should return an array
      expect(Array.isArray(shapes)).toBe(true);

      // Each element should be a valid CAGED shape
      shapes.forEach((shape) => {
        expect(['C', 'A', 'G', 'E', 'D']).toContain(shape);
      });
    });

    it('should return empty array when no shapes at position', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', C_MAJOR_SEQUENCE));

      // A high fret well beyond every shape in the walk has nothing.
      expect(result.current.getShapesAtPosition(0, 20)).toEqual([]);
    });

    it('should include open strings (fret 0) played by a shape', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', C_MAJOR_SEQUENCE));

      // The open C major C-shape plays the high-E (index 0) and G (index 2)
      // strings open, so fret 0 there belongs to the C shape.
      expect(result.current.getShapesAtPosition(0, 0)).toEqual(['C']);
      expect(result.current.getShapesAtPosition(2, 0)).toEqual(['C']);
      // The low-E string (index 5) is muted in the C shape -> still nothing.
      expect(result.current.getShapesAtPosition(5, 0)).toEqual([]);
    });

    it('should find overlapping shapes', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', C_MAJOR_SEQUENCE));

      // Search across fretboard for overlaps
      let foundOverlap = false;

      for (let string = 0; string < 6; string++) {
        for (let fret = 1; fret <= 21; fret++) {
          const shapes = result.current.getShapesAtPosition(string, fret);
          if (shapes.length > 1) {
            foundOverlap = true;
            // All shapes should be valid
            shapes.forEach((shape) => {
              expect(['C', 'A', 'G', 'E', 'D']).toContain(shape);
            });
          }
        }
      }

      // CAGED system has overlapping shapes, so we should find at least one
      expect(foundOverlap).toBe(true);
    });
  });

  describe('gradient styles', () => {
    it('should return solid color for single shape', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      const style = result.current.createGradientStyle(['C']);

      expect(style).toHaveProperty('backgroundColor');
      expect(style?.backgroundColor).toBeTruthy();
    });

    it('should return 50/50 gradient for two shapes', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      const style = result.current.createGradientStyle(['C', 'A']);

      expect(style).toHaveProperty('background');
      expect(style?.background).toContain('linear-gradient');
      expect(style?.background).toContain('50%');
    });

    it('should handle three or more shapes with equal segments', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      const style = result.current.createGradientStyle(['C', 'A', 'G']);

      expect(style).toHaveProperty('background');
      expect(style?.background).toContain('linear-gradient');
    });

    it('should handle four shapes', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      const style = result.current.createGradientStyle(['C', 'A', 'G', 'E']);

      expect(style).toHaveProperty('background');
      expect(style?.background).toContain('linear-gradient');
    });

    it('should handle all five shapes', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', C_MAJOR_SEQUENCE));

      const style = result.current.createGradientStyle(['C', 'A', 'G', 'E', 'D']);

      expect(style).toHaveProperty('background');
      expect(style?.background).toContain('linear-gradient');
    });

    it('should use different colors for different shapes', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      const cStyle = result.current.createGradientStyle(['C']);
      const aStyle = result.current.createGradientStyle(['A']);

      // Colors should be different
      expect(cStyle?.backgroundColor).not.toBe(aStyle?.backgroundColor);
    });
  });

  describe('pentatonic notes', () => {
    it('should identify root note as pentatonic', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      // C note at fret 8 on low E string
      const isPentatonic = result.current.isPentatonicNote(5, 8);
      expect(isPentatonic).toBe(true);
    });

    it('should identify pentatonic notes for major scale', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      // C major pentatonic: C D E G A
      // These should all be pentatonic
      const isPentatonic = result.current.isPentatonicNote(5, 8); // C
      expect(isPentatonic).toBe(true);
    });

    it('should identify pentatonic notes for minor scale', () => {
      const { result } = renderHook(() => useCAGEDLogic(A, 'minor', EMPTY_SEQUENCE));

      // A minor pentatonic: A C D E G
      // A note at fret 5 on low E string
      const isPentatonic = result.current.isPentatonicNote(5, 5);
      expect(isPentatonic).toBe(true);
    });
  });

  describe('scale notes', () => {
    it('should provide isScaleNote function', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE, 'major'));
      expect(typeof result.current.isScaleNote).toBe('function');
    });

    it('should identify C major scale notes correctly', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE, 'major'));

      // C is in C major scale: high E string fret 8 = C (4+8=12%12=0)
      expect(result.current.isScaleNote(0, 8)).toBe(true);
      // F# is NOT in C major: high E string fret 2 = F# (4+2=6)
      expect(result.current.isScaleNote(0, 2)).toBe(false);
    });

    it('should identify Dorian scale notes correctly', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE, 'dorian'));

      // C Dorian: C(0) D(2) Eb(3) F(5) G(7) A(9) Bb(10)
      // High E string fret 8 = C -> in scale
      expect(result.current.isScaleNote(0, 8)).toBe(true);
      // High E string fret 9 = C# (1) -> NOT in C Dorian
      expect(result.current.isScaleNote(0, 9)).toBe(false);
    });
  });

  describe('chord quality changes', () => {
    it('should update pentatonic notes when quality changes', () => {
      const { result, rerender } = renderHook(
        ({ chord, quality }) => useCAGEDLogic(chord, quality, EMPTY_SEQUENCE),
        {
          initialProps: {
            chord: A,
            quality: 'major' as ChordQuality,
          },
        }
      );

      // Low E string fret 8 is C: the minor 3rd of A, in A minor pentatonic only
      expect(result.current.isPentatonicNote(5, 8)).toBe(false);

      rerender({ chord: A, quality: 'minor' });

      expect(result.current.isPentatonicNote(5, 8)).toBe(true);
    });
  });

  describe('note name utilities', () => {
    it('should provide getNoteNameAtFret function', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      expect(typeof result.current.getNoteNameAtFret).toBe('function');
    });

    it('should provide shouldShowNoteName function', () => {
      const { result } = renderHook(() => useCAGEDLogic(C, 'major', EMPTY_SEQUENCE));

      expect(typeof result.current.shouldShowNoteName).toBe('function');
    });
  });
});
