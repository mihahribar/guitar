/**
 * Chords in a major key: the scale harmonized in thirds, as triads or as
 * seventh chords, named by Roman numeral and spelled the way the key spells
 * its notes (F major has a B♭, so its IV is Bb, never A#).
 */

import { SEVENTH_QUALITIES } from '@/shared/constants/sevenths';
import { TRIAD_QUALITIES } from '@/shared/constants/triads';
import type { SeventhQuality } from '@/shared/types/sevenths';
import type { TriadQuality } from '@/shared/types/triads';
import type { VoicingQualityInfo } from '@/shared/types/voicing';
import type { Degree, Family } from '../types';

/** Semitones above the key note for each degree of the major scale */
export const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11] as const;

export const DEGREES: readonly Degree[] = [1, 2, 3, 4, 5, 6, 7];

/** The diatonic triad and seventh chord built on each degree */
const DEGREE_CHORDS: Record<
  Degree,
  { triad: TriadQuality; seventh: SeventhQuality; triadNumeral: string; seventhNumeral: string }
> = {
  1: { triad: 'major', seventh: 'maj7', triadNumeral: 'I', seventhNumeral: 'Imaj7' },
  2: { triad: 'minor', seventh: 'min7', triadNumeral: 'ii', seventhNumeral: 'ii7' },
  3: { triad: 'minor', seventh: 'min7', triadNumeral: 'iii', seventhNumeral: 'iii7' },
  4: { triad: 'major', seventh: 'maj7', triadNumeral: 'IV', seventhNumeral: 'IVmaj7' },
  5: { triad: 'major', seventh: 'dom7', triadNumeral: 'V', seventhNumeral: 'V7' },
  6: { triad: 'minor', seventh: 'min7', triadNumeral: 'vi', seventhNumeral: 'vi7' },
  7: { triad: 'diminished', seventh: 'min7b5', triadNumeral: 'vii°', seventhNumeral: 'viiø7' },
};

/** Chord symbol suffix of a triad, e.g. "m" in Dm */
const TRIAD_SUFFIX: Record<TriadQuality, string> = {
  major: '',
  minor: 'm',
  diminished: '°',
  augmented: '+',
};

/** The twelve major keys as usually written, indexed by pitch class */
export const KEY_NAMES: readonly string[] = [
  'C',
  'Db',
  'D',
  'Eb',
  'E',
  'F',
  'F#',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
];

const LETTERS = 'CDEFGAB';
const NATURAL_PITCH = [0, 2, 4, 5, 7, 9, 11];
const ACCIDENTALS: Record<number, string> = { [-2]: 'bb', [-1]: 'b', 0: '', 1: '#', 2: '##' };

/**
 * The seven notes of a major key, one per letter starting from the key's own
 * letter, e.g. F G A Bb C D E for F.
 */
export function spellScale(key: number): string[] {
  const first = LETTERS.indexOf(KEY_NAMES[key][0]);
  return MAJOR_SCALE.map((step, i) => {
    const letter = (first + i) % LETTERS.length;
    const pitch = (key + step) % 12;
    // Signed distance from the natural letter, in -6..5
    const shift = ((pitch - NATURAL_PITCH[letter] + 18) % 12) - 6;
    return `${LETTERS[letter]}${ACCIDENTALS[shift]}`;
  });
}

/** One chord of a key, ready to be drawn and named */
export interface KeyChord {
  degree: Degree;
  /** Pitch class of the chord root */
  root: number;
  /** Quality id for the family's sequence builder */
  quality: TriadQuality | SeventhQuality;
  info: VoicingQualityInfo;
  /** Chord symbol spelled in the key, e.g. "Bbmaj7" */
  name: string;
  /** Roman numeral, e.g. "ii7" */
  numeral: string;
}

/** The chord on `degree` of the major key `key`, as a triad or a seventh chord */
export function chordInKey(key: number, degree: Degree, family: Family): KeyChord {
  const chord = DEGREE_CHORDS[degree];
  const root = (key + MAJOR_SCALE[degree - 1]) % 12;
  const rootName = spellScale(key)[degree - 1];

  if (family === 'triads') {
    return {
      degree,
      root,
      quality: chord.triad,
      info: TRIAD_QUALITIES[chord.triad],
      name: `${rootName}${TRIAD_SUFFIX[chord.triad]}`,
      numeral: chord.triadNumeral,
    };
  }
  return {
    degree,
    root,
    quality: chord.seventh,
    info: SEVENTH_QUALITIES[chord.seventh],
    name: `${rootName}${SEVENTH_QUALITIES[chord.seventh].short}`,
    numeral: chord.seventhNumeral,
  };
}

/** Common progressions; a link stores only their degrees, so labels can change freely */
export const PRESETS: readonly { label: string; degrees: readonly Degree[] }[] = [
  { label: 'ii-V-I', degrees: [2, 5, 1] },
  { label: 'I-vi-IV-V', degrees: [1, 6, 4, 5] },
  { label: 'I-IV-V', degrees: [1, 4, 5] },
  { label: 'I-V-vi-IV', degrees: [1, 5, 6, 4] },
  { label: 'vi-IV-I-V', degrees: [6, 4, 1, 5] },
  { label: 'I-vi-ii-V', degrees: [1, 6, 2, 5] },
];
