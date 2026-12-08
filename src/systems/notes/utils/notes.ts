import { getNoteAtFret } from '@/shared/utils/musicTheory';
import { LETTERS, NATURAL_PITCH, ROOTS, TONES, type Root } from '../constants';

const ACCIDENTAL_TEXT: Record<number, string> = { [-2]: '♭♭', [-1]: '♭', 0: '', 1: '#', 2: '##' };

/** A root's name as shown in the picker, e.g. `B♭` or `F#` */
export function rootName(root: Root): string {
  return `${root.letter}${ACCIDENTAL_TEXT[root.accidental]}`;
}

/** The root spelling for a pitch class; every pitch class has exactly one */
export function rootForPitch(pc: number): Root {
  return ROOTS[((pc % 12) + 12) % 12];
}

/**
 * The note `semitones` above `root`, spelled by its interval: the letter moves
 * as many steps as the interval's number says, and the accidental makes up the
 * rest. So root F's ♭7 is E♭, never D#.
 */
export function spellNote(root: Root, semitones: number): string {
  const tone = TONES[semitones];
  const letter = LETTERS[(LETTERS.indexOf(root.letter) + tone.steps) % LETTERS.length];
  const pitch = (root.pc + tone.semitones) % 12;
  // Normalised to -6..5, so B♭♭ (A) reads -2 and E# (F) reads +1
  const accidental = ((pitch - NATURAL_PITCH[letter] + 18) % 12) - 6;
  return `${letter}${ACCIDENTAL_TEXT[accidental]}`;
}

/** Semitones from the root to the note at a fret (string index 0 is the high E) */
export function toneAt(rootPc: number, stringIndex: number, fret: number): number {
  return (getNoteAtFret(stringIndex, fret) - rootPc + 12) % 12;
}
