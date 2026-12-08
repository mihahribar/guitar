import { describe, it, expect } from 'vitest';
import {
  clampWindowStart,
  fittingWindowStart,
  MAX_WINDOW_START,
  setString,
  tapCell,
  tapNut,
} from './chordBox';
import type { ChordShape } from '../types/chordBox';

// Index 0 = high E. C major, x32010 written low to high
const C: ChordShape = [0, 1, 0, 2, 3, null];
const ALL_MUTED: ChordShape = [null, null, null, null, null, null];

describe('chordBox', () => {
  describe('fittingWindowStart', () => {
    it('opens at the nut when every dot is within fret 5', () => {
      expect(fittingWindowStart(C)).toBe(1);
      expect(fittingWindowStart(ALL_MUTED)).toBe(1);
    });

    it('opens at the lowest fretted note higher up', () => {
      expect(fittingWindowStart([null, 11, 12, 12, 10, null])).toBe(10);
    });

    it('opens at the lowest fretted note when the shape is wider than the box', () => {
      expect(fittingWindowStart([null, null, 12, null, 3, null])).toBe(3);
    });

    it('never starts past the last full window', () => {
      expect(fittingWindowStart([21, 20, null, null, null, null])).toBe(MAX_WINDOW_START);
    });
  });

  describe('clampWindowStart', () => {
    it('keeps the window on the neck', () => {
      expect(clampWindowStart(0)).toBe(1);
      expect(clampWindowStart(8)).toBe(8);
      expect(clampWindowStart(20)).toBe(MAX_WINDOW_START);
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
