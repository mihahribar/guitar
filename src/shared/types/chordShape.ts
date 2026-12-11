/**
 * Types for a full chord shape: one fret state per string, as the Chords page
 * draws it and the Progressions page plays it
 */

import type { ChordType } from '@/shared/constants/chordTypes';

/** `null` = muted, `0` = open, `1`-`21` = fretted */
export type FretState = number | null;

/** One state per string, index 0 = high E, index 5 = low E */
export type ChordShape = readonly FretState[];

/** A chord by name alone: its root, type and bass note, all pitch classes */
export interface ChordSpec {
  root: number;
  type: ChordType;
  /** Equals `root` unless the chord is a slash chord */
  bass: number;
}
