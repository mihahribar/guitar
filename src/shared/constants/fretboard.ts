/**
 * Fretboard, music theory and display constants shared by every system
 */

/**
 * Fretboard dimensions and musical constants
 */
export const FRETBOARD_CONSTANTS = {
  /** Highest fret on the neck (a standard 21-fret electric) */
  MAX_FRET: 21,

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
  /** Fret positions that should show position markers */
  FRET_MARKERS: [3, 5, 7, 9, 12, 15, 17, 19, 21] as const,
} as const;
