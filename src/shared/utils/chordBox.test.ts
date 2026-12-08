import { describe, it, expect } from 'vitest';
import {
  fittingWindowStart,
  fretSpanFits,
  MAX_WINDOW_START,
  setString,
  tapCell,
  tapNut,
  windowRange,
} from './chordBox';
import type { ChordShape } from '../types/chordBox';

// Index 0 = high E. C major, x32010 written low to high
const C: ChordShape = [0, 1, 0, 2, 3, null];
const ALL_MUTED: ChordShape = [null, null, null, null, null, null];

describe('chordBox', () => {
  describe('fretSpanFits', () => {
    it('accepts shapes within five frets', () => {
      expect(fretSpanFits(C)).toBe(true);
      expect(fretSpanFits([5, null, null, null, 1, null])).toBe(true);
    });

    it('rejects shapes wider than five frets', () => {
      expect(fretSpanFits([6, null, null, null, 1, null])).toBe(false);
    });

    it('ignores open and muted strings', () => {
      expect(fretSpanFits([0, 0, 0, null, 12, null])).toBe(true);
      expect(fretSpanFits(ALL_MUTED)).toBe(true);
    });
  });

  describe('fittingWindowStart', () => {
    it('opens at the nut when every dot is within fret 5', () => {
      expect(fittingWindowStart(C)).toBe(1);
      expect(fittingWindowStart(ALL_MUTED)).toBe(1);
    });

    it('opens at the lowest fretted note higher up', () => {
      expect(fittingWindowStart([null, 11, 12, 12, 10, null])).toBe(10);
    });

    it('never starts past the last full window', () => {
      expect(fittingWindowStart([21, 20, null, null, null, null])).toBe(MAX_WINDOW_START);
    });
  });

  describe('windowRange', () => {
    it('slides freely with no fretted dots', () => {
      expect(windowRange([0, 0, 0, 0, 0, 0])).toEqual({ min: 1, max: MAX_WINDOW_START });
    });

    it('keeps every dot inside the window', () => {
      expect(windowRange([null, null, null, null, 3, null])).toEqual({ min: 1, max: 3 });
      expect(windowRange([null, null, 7, null, 9, null])).toEqual({ min: 5, max: 7 });
    });

    it('stops at both ends of the neck', () => {
      expect(windowRange([21, null, null, null, null, null])).toEqual({
        min: 17,
        max: MAX_WINDOW_START,
      });
      expect(windowRange([1, null, null, null, 5, null])).toEqual({ min: 1, max: 1 });
    });
  });

  describe('edits', () => {
    it('moves a string dot to the tapped fret', () => {
      expect(tapCell(C, 4, 5)).toEqual([0, 1, 0, 2, 5, null]);
    });

    it('mutes a string when its dot is tapped again', () => {
      expect(tapCell(C, 4, 3)).toEqual([0, 1, 0, 2, null, null]);
    });

    it('toggles open and muted above the nut', () => {
      expect(tapNut(C, 5)).toEqual([0, 1, 0, 2, 3, 0]);
      expect(tapNut(C, 0)).toEqual([null, 1, 0, 2, 3, null]);
    });

    it('opens a fretted string tapped above the nut', () => {
      expect(tapNut(C, 1)).toEqual([0, 0, 0, 2, 3, null]);
    });

    it('sets one string and leaves the others', () => {
      expect(setString(C, 3, null)).toEqual([0, 1, 0, null, 3, null]);
    });
  });
});
