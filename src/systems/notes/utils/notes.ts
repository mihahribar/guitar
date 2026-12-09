import { ROOTS, type Root } from '../constants';

const ACCIDENTAL_TEXT: Record<Root['accidental'], string> = { [-1]: '♭', 0: '', 1: '♯' };

/** A note's name as shown on the picker and the dots, e.g. `B♭` or `F#` */
export function rootName(root: Root): string {
  return `${root.letter}${ACCIDENTAL_TEXT[root.accidental]}`;
}

/** The spelling for a pitch class; every pitch class has exactly one */
export function rootForPitch(pc: number): Root {
  return ROOTS[((pc % 12) + 12) % 12];
}
