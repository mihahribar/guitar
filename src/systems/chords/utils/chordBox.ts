/**
 * Pure logic behind the chord box: its 5-fret window and the edits a tap makes
 */

import { FRETBOARD_CONSTANTS } from '@/shared/constants/fretboard';
import type { ChordShape, FretState } from '@/shared/types/chordShape';

/** Frets the box shows at once */
export const BOX_FRETS = 5;

/**
 * Highest first fret of the window, so the window never runs off the neck. The
 * chord dictionary stays on the default 21-fret neck, whatever the player's fret count.
 */
export const MAX_WINDOW_START = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT - BOX_FRETS + 1;

function frettedFrets(shape: ChordShape): number[] {
  return shape.filter((fret): fret is number => fret !== null && fret > 0);
}

/** First fret of the window to open a shape at: the nut when it fits there, else its lowest fret */
export function fittingWindowStart(shape: ChordShape): number {
  const frets = frettedFrets(shape);
  if (frets.length === 0 || Math.max(...frets) <= BOX_FRETS) return 1;
  return Math.min(Math.min(...frets), MAX_WINDOW_START);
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

/** Strings in the box, index 0 = high E */
export const STRING_COUNT = 6;

/**
 * Screen column of a string, counted from the left. The low E (index 5) is drawn
 * first, or last when the box is mirrored for a left-handed player. The mapping is
 * its own inverse, so it also turns a column back into a string.
 */
export function columnOf(string: number, leftHanded: boolean): number {
  return leftHanded ? string : STRING_COUNT - 1 - string;
}
