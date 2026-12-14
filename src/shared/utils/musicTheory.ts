/**
 * Shared music theory utilities for guitar learning systems
 *
 * This module provides core music theory calculations and utilities
 * that can be used across different guitar learning systems (CAGED, scales, etc.)
 */

import { accidentals } from '@/shared/utils/accidentals';
import { MUSIC_THEORY_CONSTANTS, FRETBOARD_CONSTANTS } from '../constants/fretboard';

// Re-export constants for convenience
export { FRETBOARD_CONSTANTS };

/**
 * Standard guitar tuning (semitones from C)
 * E(4), B(11), G(7), D(2), A(9), E(4)
 */
export const STANDARD_TUNING = [4, 11, 7, 2, 9, 4] as const;

/**
 * Chromatic scale to note names as links write them (`C#`); pages show NOTE_NAMES
 */
export const CHROMATIC_TO_NOTE_NAME: readonly string[] = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const;

/** The twelve roots as pages show them, with ♯ glyphs; links use CHROMATIC_TO_NOTE_NAME */
export const NOTE_NAMES: readonly string[] = CHROMATIC_TO_NOTE_NAME.map(accidentals);

/** All twelve roots as select options, valued by pitch class */
export const ROOT_OPTIONS = NOTE_NAMES.map((name, value) => ({ value, label: name }));

/**
 * String names for display purposes
 */
export const STRING_NAMES = ['E', 'B', 'G', 'D', 'A', 'E'] as const;

/**
 * Absolute (octave-aware) open-string semitone values derived from a tuning
 * supplied as pitch classes.
 *
 * `STANDARD_TUNING` stores pitch classes (mod 12), so a naive `tuning[s] + fret`
 * conflates octaves on the high-E/B and A/D string boundaries — two notes an
 * octave apart would look identical, while a genuine unison would be missed.
 * We walk from the lowest string upward, adding the minimal positive interval to
 * reach the next pitch class, which reproduces standard tuning's real octave
 * layout (perfect-fourth gaps with the major-third G→B exception).
 *
 * @param tuning - Open-string pitch classes (0-11), low string last
 * @returns Absolute open-string semitone values (arbitrary but consistent base)
 */
export function absoluteOpenPitches(tuning: readonly number[] = STANDARD_TUNING): number[] {
  const last = tuning.length - 1;
  const abs: number[] = [];
  abs[last] = tuning[last];
  for (let i = last - 1; i >= 0; i--) {
    const interval = (tuning[i] - tuning[i + 1] + 12) % 12;
    abs[i] = abs[i + 1] + interval;
  }
  return abs;
}

/**
 * Calculate the chromatic note value at a specific string and fret position
 * @param stringIndex - Guitar string index (0 = high E, 5 = low E)
 * @param fretNumber - Fret number (0 = open, 1 = first fret, etc.)
 * @returns Chromatic value (0-11) representing the note
 */
export function getNoteAtFret(stringIndex: number, fretNumber: number): number {
  if (stringIndex < 0 || stringIndex >= STANDARD_TUNING.length) {
    throw new Error(
      `Invalid string index: ${stringIndex}. Must be 0-${STANDARD_TUNING.length - 1}`
    );
  }
  if (fretNumber < 0 || fretNumber > FRETBOARD_CONSTANTS.HIGHEST_FRET) {
    throw new Error(
      `Invalid fret number: ${fretNumber}. Must be 0-${FRETBOARD_CONSTANTS.HIGHEST_FRET}`
    );
  }

  return (STANDARD_TUNING[stringIndex] + fretNumber) % FRETBOARD_CONSTANTS.CHROMATIC_OCTAVE;
}

/**
 * Get the note name at a specific string and fret position
 * @param stringIndex - Guitar string index (0 = high E, 5 = low E)
 * @param fretNumber - Fret number (0 = open, 1 = first fret, etc.)
 * @returns Note name string with sharp notation
 */
export function getNoteNameAtFret(stringIndex: number, fretNumber: number): string {
  const chromaticValue = getNoteAtFret(stringIndex, fretNumber);
  return NOTE_NAMES[chromaticValue];
}

/**
 * Check if a note should be displayed (natural notes only)
 * @param stringIndex - Guitar string index
 * @param fretNumber - Fret number
 * @returns True if note should be shown (natural notes only)
 */
export function shouldShowNoteName(stringIndex: number, fretNumber: number): boolean {
  const chromaticValue = getNoteAtFret(stringIndex, fretNumber);
  return MUSIC_THEORY_CONSTANTS.NATURAL_NOTE_POSITIONS.includes(
    chromaticValue as (typeof MUSIC_THEORY_CONSTANTS.NATURAL_NOTE_POSITIONS)[number]
  );
}

/**
 * Calculate chromatic distance between two notes
 * @param fromNote - Starting note chromatic value (0-11)
 * @param toNote - Target note chromatic value (0-11)
 * @returns Chromatic distance in semitones (0-11)
 */
export function calculateChromaticDistance(fromNote: number, toNote: number): number {
  return (
    (toNote - fromNote + FRETBOARD_CONSTANTS.CHROMATIC_OCTAVE) %
    FRETBOARD_CONSTANTS.CHROMATIC_OCTAVE
  );
}
