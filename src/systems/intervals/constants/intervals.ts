import { GENERIC_INTERVAL_LABELS, INTERVAL_NAMES } from '@/shared/constants/chordTypes';
import { accidentals } from '@/shared/utils/accidentals';

/** Whether the 2nd, 3rd, 6th and 7th are major or minor; the rest are perfect in both */
export type IntervalQuality = 'major' | 'minor';

export interface IntervalNumber {
  /** 2 to 8, the octave being 8. Part of the public link format (`ints=3,5`) */
  number: number;
  /** Chip and dot colour, the same in both qualities */
  color: string;
  /** Semitones above the root in each quality */
  semitones: Record<IntervalQuality, number>;
}

/**
 * The interval numbers in chip order. The 4th, 5th and octave are perfect, so
 * they do not change with the quality, and the tritone has no number of its own.
 * The colours avoid the root's red.
 */
export const INTERVAL_NUMBERS: readonly IntervalNumber[] = [
  { number: 2, color: '#FF9F43', semitones: { major: 2, minor: 1 } },
  { number: 3, color: '#1DD1A1', semitones: { major: 4, minor: 3 } },
  { number: 4, color: '#45B7D1', semitones: { major: 5, minor: 5 } },
  { number: 5, color: '#54A0FF', semitones: { major: 7, minor: 7 } },
  { number: 6, color: '#FECA57', semitones: { major: 9, minor: 8 } },
  { number: 7, color: '#A55EEA', semitones: { major: 11, minor: 10 } },
  { number: 8, color: '#C8D6E5', semitones: { major: 12, minor: 12 } },
];

export const INTERVAL_NUMBER_IDS = INTERVAL_NUMBERS.map((n) => n.number);

/** Dot and chip label for semitones above the root, e.g. `♭3`; the octave is `8` */
export function intervalLabel(semitones: number): string {
  return semitones === 12 ? '8' : accidentals(GENERIC_INTERVAL_LABELS[semitones]);
}

/** Full name for semitones above the root, e.g. `minor 3rd` */
export function intervalName(semitones: number): string {
  return semitones === 12 ? 'octave' : INTERVAL_NAMES[semitones];
}
