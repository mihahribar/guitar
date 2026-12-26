/**
 * Types for the vertical chord box. Its fret states are the shared
 * `ChordShape` (`@/shared/types/chordShape`).
 */

/** Text under one string: its note and its role in the chord, e.g. `E` and `3` */
export interface StringLabel {
  note: string;
  interval: string;
}
