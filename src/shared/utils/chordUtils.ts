import { MUSIC_THEORY_CONSTANTS } from '../constants/fretboard';
import type { ChordQuality } from '../types/core';

/**
 * Get pentatonic intervals based on chord quality
 * @param quality - Chord quality (major or minor)
 * @returns Array of pentatonic intervals in semitones
 */
export function getPentatonicIntervals(quality: ChordQuality): readonly number[] {
  return quality === 'major'
    ? MUSIC_THEORY_CONSTANTS.MAJOR_PENTATONIC_INTERVALS
    : MUSIC_THEORY_CONSTANTS.MINOR_PENTATONIC_INTERVALS;
}
