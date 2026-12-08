/**
 * Note spellings and colour for the note explorer
 */

type Letter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

/** A note as written: its letter and how far it is raised (+) or lowered (-) */
export interface Root {
  pc: number;
  letter: Letter;
  accidental: -1 | 0 | 1;
}

/**
 * The twelve notes in pitch order, each spelled the way most key signatures
 * write it: flats for D♭ E♭ A♭ B♭, a sharp only for F#.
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

/** Colour of the selected note's dots and the note picker */
export const ROOT_COLOR = '#FF6B6B';

export * from './help';
