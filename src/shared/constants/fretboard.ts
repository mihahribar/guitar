/**
 * Fretboard, music theory and display constants shared by every system
 */

/** The fret counts a player can pick in the Settings menu */
export const FRET_COUNTS = [21, 22, 24] as const;

/** How many frets the player's neck has, and so its highest fret */
export type FretCount = (typeof FRET_COUNTS)[number];

/**
 * Fretboard dimensions and musical constants
 */
export const FRETBOARD_CONSTANTS = {
  /**
   * Frets on the neck until the player picks another count: a standard 21-fret
   * electric. Links and the chord dictionary stay on this neck.
   */
  DEFAULT_FRET_COUNT: 21 as FretCount,

  /** The highest fret of the longest neck a player can pick */
  HIGHEST_FRET: 24,

  /** Number of semitones in an octave */
  CHROMATIC_OCTAVE: 12,
} as const;

/** Semitones above the tonic of each major scale degree, 1 to 7 */
export const MAJOR_SCALE_STEPS = [0, 2, 4, 5, 7, 9, 11] as const;

/**
 * Music theory intervals and scales
 */
export const MUSIC_THEORY_CONSTANTS = {
  /** Chromatic scale positions for natural notes only (no sharps/flats): C major */
  NATURAL_NOTE_POSITIONS: MAJOR_SCALE_STEPS,
} as const;

/**
 * Visual and UI constants
 */
export const UI_CONSTANTS = {
  /**
   * Frets with an inlay and a fret number. 24 is a double dot like 12. A 22-fret
   * neck has no marker at 22, so the list skips it.
   */
  FRET_MARKERS: [3, 5, 7, 9, 12, 15, 17, 19, 21, 24] as const,
} as const;
