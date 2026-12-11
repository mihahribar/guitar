/**
 * Names of a key's scale degrees and the notes of the triad built on each
 */

import type { DiatonicChord, KeyMode } from '@/shared/utils/keys';

const DEGREE_NAMES = ['Tonic', 'Supertonic', 'Mediant', 'Subdominant', 'Dominant', 'Submediant'];

/**
 * E.g. `Dominant` for step 4. The seventh is a leading tone in major, a
 * semitone below the tonic, and a subtonic in natural minor, a whole tone below.
 */
export function degreeName(step: number, mode: KeyMode): string {
  return DEGREE_NAMES[step] ?? (mode === 'major' ? 'Leading tone' : 'Subtonic');
}

/** Root, third and fifth of the chord on `step`, as line-of-fifths positions */
export function triadNotes(chords: readonly DiatonicChord[], step: number): number[] {
  return [0, 2, 4].map((offset) => chords[(step + offset) % 7].root);
}
