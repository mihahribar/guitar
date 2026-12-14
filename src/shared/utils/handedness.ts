import { FRETBOARD_CONSTANTS, type FretCount } from '../constants/fretboard';
import type { FretNumber } from '../types/core';

/** Pixel width of the string-label column (Tailwind w-8 / 2rem) */
export const LABEL_COLUMN_WIDTH = 32;

/** Frets 1 to the last in screen order, left to right: reversed for a left-handed player */
export function fretOrder(
  leftHanded: boolean,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): FretNumber[] {
  const frets = Array.from({ length: fretCount }, (_, i) => (i + 1) as FretNumber);
  return leftHanded ? frets.reverse() : frets;
}

/**
 * Pixel offset from the table's left edge to the centre of a fret (1-based, may be
 * fractional). The label column sits left of fret 1, or right of it when left-handed.
 */
export function fretCenterX(
  fret: number,
  scrollWidth: number,
  leftHanded: boolean,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): number {
  const fretWidth = (scrollWidth - LABEL_COLUMN_WIDTH) / fretCount;
  return leftHanded
    ? (fretCount - fret + 0.5) * fretWidth
    : LABEL_COLUMN_WIDTH + (fret - 0.5) * fretWidth;
}

/** The arrow keys that move down and up the neck, so the arrow matches the screen */
export function neckArrows(leftHanded: boolean) {
  return leftHanded
    ? { down: 'ArrowRight', up: 'ArrowLeft' }
    : { down: 'ArrowLeft', up: 'ArrowRight' };
}
