/**
 * Pure logic behind the chord box: its 5-fret window and the edits a tap makes
 */

import { FRETBOARD_CONSTANTS } from '../constants/fretboard';
import type { ChordShape, FretState } from '../types/chordBox';

/** Frets the box shows at once */
export const BOX_FRETS = 5;

/** Highest first fret of the window, so the window never runs off the neck */
export const MAX_WINDOW_START = FRETBOARD_CONSTANTS.MAX_FRET - BOX_FRETS + 1;

function frettedFrets(shape: ChordShape): number[] {
  return shape.filter((fret): fret is number => fret !== null && fret > 0);
}

/** True when every fretted note fits in one window */
export function fretSpanFits(shape: ChordShape): boolean {
  const frets = frettedFrets(shape);
  if (frets.length === 0) return true;
  return Math.max(...frets) - Math.min(...frets) < BOX_FRETS;
}

/** First fret of the window to open a shape at: the nut when it fits there, else its lowest fret */
export function fittingWindowStart(shape: ChordShape): number {
  const frets = frettedFrets(shape);
  if (frets.length === 0 || Math.max(...frets) <= BOX_FRETS) return 1;
  return Math.min(Math.min(...frets), MAX_WINDOW_START);
}

/** Window starts that keep every fretted dot visible */
export function windowRange(shape: ChordShape): { min: number; max: number } {
  const frets = frettedFrets(shape);
  if (frets.length === 0) return { min: 1, max: MAX_WINDOW_START };
  return {
    min: Math.max(1, Math.max(...frets) - BOX_FRETS + 1),
    max: Math.min(MAX_WINDOW_START, Math.min(...frets)),
  };
}

/** The shape with one string set to `fret` */
export function setString(shape: ChordShape, string: number, fret: FretState): ChordShape {
  return shape.map((current, index) => (index === string ? fret : current));
}

/** Tapping a fret moves the string's dot there; tapping the dot again mutes the string */
export function tapCell(shape: ChordShape, string: number, fret: number): ChordShape {
  return setString(shape, string, shape[string] === fret ? null : fret);
}

/** Tapping above the nut toggles open and muted; a fretted string becomes open */
export function tapNut(shape: ChordShape, string: number): ChordShape {
  return setString(shape, string, shape[string] === 0 ? null : 0);
}
