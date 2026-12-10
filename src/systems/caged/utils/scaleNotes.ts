/**
 * Scale membership on the neck, for the CAGED pentatonic and scale overlays
 */

import type { ChordQuality } from '@/shared/types/core';
import { FRETBOARD_CONSTANTS, getNoteAtFret } from '@/shared/utils/musicTheory';

const PENTATONIC_INTERVALS: Record<ChordQuality, readonly number[]> = {
  major: [0, 2, 4, 7, 9],
  minor: [0, 3, 5, 7, 10],
};

/** Pentatonic intervals in semitones from the root, for the chord quality */
export function getPentatonicIntervals(quality: ChordQuality): readonly number[] {
  return PENTATONIC_INTERVALS[quality];
}

/**
 * Calculate if a note at a specific position is part of a scale
 * @param stringIndex - Guitar string index
 * @param fretNumber - Fret number
 * @param rootNote - Root note chromatic value (0-11)
 * @param intervals - Scale intervals array (e.g., [0, 2, 4, 5, 7, 9, 11] for major)
 * @returns True if the note is part of the scale
 */
export function isScaleNote(
  stringIndex: number,
  fretNumber: number,
  rootNote: number,
  intervals: readonly number[]
): boolean {
  const noteAtFret = getNoteAtFret(stringIndex, fretNumber);
  const scaleNotes = intervals.map(
    (interval) => (rootNote + interval) % FRETBOARD_CONSTANTS.CHROMATIC_OCTAVE
  );
  return scaleNotes.includes(noteAtFret);
}
