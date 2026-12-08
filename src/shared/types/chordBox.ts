/**
 * Types for the vertical chord box: one fret state per string
 */

/** `null` = muted, `0` = open, `1`-`21` = fretted */
export type FretState = number | null;

/** One state per string, index 0 = high E, index 5 = low E */
export type ChordShape = readonly FretState[];

/** Text under one string: its note and its role in the chord, e.g. `E` and `3` */
export interface StringLabel {
  note: string;
  interval: string;
}

/** A finger laid across several strings at one fret */
export interface Barre {
  fret: number;
  /** String indexes the barre covers, inclusive (index 0 = high E) */
  fromString: number;
  toString: number;
}
