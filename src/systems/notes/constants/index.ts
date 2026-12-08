/**
 * Roots, tones and colours for the note and interval map
 */

/** Note letters in order, so a letter step is an index offset (mod 7) */
export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

export type Letter = (typeof LETTERS)[number];

/** Pitch class of each natural note */
export const NATURAL_PITCH: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** A root as written: its letter and how far it is raised (+) or lowered (-) */
export interface Root {
  pc: number;
  letter: Letter;
  accidental: -1 | 0 | 1;
}

/**
 * The twelve roots in pitch order, each spelled the way most key signatures
 * write it, so the notes spelled from it need the fewest accidentals.
 */
export const ROOTS: readonly Root[] = [
  { pc: 0, letter: 'C', accidental: 0 },
  { pc: 1, letter: 'D', accidental: -1 },
  { pc: 2, letter: 'D', accidental: 0 },
  { pc: 3, letter: 'E', accidental: -1 },
  { pc: 4, letter: 'E', accidental: 0 },
  { pc: 5, letter: 'F', accidental: 0 },
  { pc: 6, letter: 'F', accidental: 1 },
  { pc: 7, letter: 'G', accidental: 0 },
  { pc: 8, letter: 'A', accidental: -1 },
  { pc: 9, letter: 'A', accidental: 0 },
  { pc: 10, letter: 'B', accidental: -1 },
  { pc: 11, letter: 'B', accidental: 0 },
];

/** One interval from the root, named once so it spells the same way in every key */
interface Tone {
  /** Semitones above the root */
  semitones: number;
  /** Letter steps above the root: a 3rd of any kind is two letters up */
  steps: number;
  /** Chip and dot label */
  label: string;
  /** How the tone is written in a link (`tones=R,b3,5`) */
  token: string;
}

/** The twelve tones in semitone order; the index is the semitone count */
export const TONES: readonly Tone[] = [
  { semitones: 0, steps: 0, label: 'R', token: 'R' },
  { semitones: 1, steps: 1, label: '♭2', token: 'b2' },
  { semitones: 2, steps: 1, label: '2', token: '2' },
  { semitones: 3, steps: 2, label: '♭3', token: 'b3' },
  { semitones: 4, steps: 2, label: '3', token: '3' },
  { semitones: 5, steps: 3, label: '4', token: '4' },
  { semitones: 6, steps: 4, label: '♭5', token: 'b5' },
  { semitones: 7, steps: 4, label: '5', token: '5' },
  { semitones: 8, steps: 5, label: '♭6', token: 'b6' },
  { semitones: 9, steps: 5, label: '6', token: '6' },
  { semitones: 10, steps: 6, label: '♭7', token: 'b7' },
  { semitones: 11, steps: 6, label: '7', token: '7' },
];

/** Every tone, as semitones above the root */
export const ALL_TONES: readonly number[] = TONES.map((tone) => tone.semitones);

/** Number keys 1-7 select the major-scale degree with that number */
export const DEGREE_SEMITONES = [0, 2, 4, 5, 7, 9, 11] as const;

/** Root dots stand out; every other lit tone shares one colour */
export const ROOT_COLOR = '#FF6B6B';
export const TONE_COLOR = '#45B7D1';

export * from './help';
