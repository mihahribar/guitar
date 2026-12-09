/**
 * Chords in a major or minor key: the scale harmonized in thirds, as triads or
 * as seventh chords, named by Roman numeral and spelled the way the key spells
 * its notes (F major has a B♭, so its IV is Bb, never A#).
 *
 * Minor keys use natural minor with one change: V is major (V7 as a seventh
 * chord), from the raised 7th of harmonic minor, because that is the V nearly
 * every minor-key song plays. The raised 7th is only the V chord's 3rd, so it
 * never changes a chord root's spelling.
 */

import { SEVENTH_QUALITIES } from '@/shared/constants/sevenths';
import { TRIAD_QUALITIES } from '@/shared/constants/triads';
import type { SeventhQuality } from '@/shared/types/sevenths';
import type { TriadQuality } from '@/shared/types/triads';
import type { VoicingQualityInfo } from '@/shared/types/voicing';
import type { Degree, Family, Mode } from '../types';

/** Semitones above the key note for each degree of the key's scale */
export const SCALES: Record<Mode, readonly number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
};

export const DEGREES: readonly Degree[] = [1, 2, 3, 4, 5, 6, 7];

interface DegreeChord {
  triad: TriadQuality;
  seventh: SeventhQuality;
  triadNumeral: string;
  seventhNumeral: string;
}

const chord = (
  triad: TriadQuality,
  seventh: SeventhQuality,
  triadNumeral: string,
  seventhNumeral: string
): DegreeChord => ({ triad, seventh, triadNumeral, seventhNumeral });

/** The triad and seventh chord built on each degree, I to vii */
const DEGREE_CHORDS: Record<Mode, readonly DegreeChord[]> = {
  major: [
    chord('major', 'maj7', 'I', 'Imaj7'),
    chord('minor', 'min7', 'ii', 'ii7'),
    chord('minor', 'min7', 'iii', 'iii7'),
    chord('major', 'maj7', 'IV', 'IVmaj7'),
    chord('major', 'dom7', 'V', 'V7'),
    chord('minor', 'min7', 'vi', 'vi7'),
    chord('diminished', 'min7b5', 'vii°', 'viiø7'),
  ],
  minor: [
    chord('minor', 'min7', 'i', 'i7'),
    chord('diminished', 'min7b5', 'ii°', 'iiø7'),
    chord('major', 'maj7', 'III', 'IIImaj7'),
    chord('minor', 'min7', 'iv', 'iv7'),
    // Harmonic minor's raised 7th: natural minor would give v and v7
    chord('major', 'dom7', 'V', 'V7'),
    chord('major', 'maj7', 'VI', 'VImaj7'),
    chord('major', 'dom7', 'VII', 'VII7'),
  ],
};

/** Chord symbol suffix of a triad, e.g. "m" in Dm */
const TRIAD_SUFFIX: Record<TriadQuality, string> = {
  major: '',
  minor: 'm',
  diminished: '°',
  augmented: '+',
};

/**
 * The twelve keys of each mode as usually written, indexed by pitch class.
 * Each name is the one with fewer accidentals in its key signature, so the
 * minor keys differ from the major ones: C#m (4 sharps), not Dbm, and G#m (5
 * sharps), not Abm (7 flats).
 */
export const KEY_NAMES: Record<Mode, readonly string[]> = {
  major: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
  minor: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'],
};

const LETTERS = 'CDEFGAB';
const NATURAL_PITCH = [0, 2, 4, 5, 7, 9, 11];
const ACCIDENTALS: Record<number, string> = { [-2]: 'bb', [-1]: 'b', 0: '', 1: '#', 2: '##' };

/**
 * The seven notes of a key, one per letter starting from the key's own
 * letter, e.g. F G A Bb C D E for F major and D E F G A Bb C for D minor.
 */
export function spellScale(key: number, mode: Mode): string[] {
  const first = LETTERS.indexOf(KEY_NAMES[mode][key][0]);
  return SCALES[mode].map((step, i) => {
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

/** The chord on `degree` of the key, as a triad or a seventh chord */
export function chordInKey(key: number, mode: Mode, degree: Degree, family: Family): KeyChord {
  const chosen = DEGREE_CHORDS[mode][degree - 1];
  const root = (key + SCALES[mode][degree - 1]) % 12;
  const rootName = spellScale(key, mode)[degree - 1];

  if (family === 'triads') {
    return {
      degree,
      root,
      quality: chosen.triad,
      info: TRIAD_QUALITIES[chosen.triad],
      name: `${rootName}${TRIAD_SUFFIX[chosen.triad]}`,
      numeral: chosen.triadNumeral,
    };
  }
  return {
    degree,
    root,
    quality: chosen.seventh,
    info: SEVENTH_QUALITIES[chosen.seventh],
    name: `${rootName}${SEVENTH_QUALITIES[chosen.seventh].short}`,
    numeral: chosen.seventhNumeral,
  };
}

/** Common progressions of each mode; a link stores only their degrees, so labels can change freely */
export const PRESETS: Record<Mode, readonly { label: string; degrees: readonly Degree[] }[]> = {
  major: [
    { label: 'ii-V-I', degrees: [2, 5, 1] },
    { label: 'I-vi-IV-V', degrees: [1, 6, 4, 5] },
    { label: 'I-IV-V', degrees: [1, 4, 5] },
    { label: 'I-V-vi-IV', degrees: [1, 5, 6, 4] },
    { label: 'vi-IV-I-V', degrees: [6, 4, 1, 5] },
    { label: 'I-vi-ii-V', degrees: [1, 6, 2, 5] },
  ],
  minor: [
    { label: 'ii°-V-i', degrees: [2, 5, 1] },
    { label: 'i-iv-V', degrees: [1, 4, 5] },
    { label: 'i-VI-III-VII', degrees: [1, 6, 3, 7] },
    { label: 'i-VII-VI-V', degrees: [1, 7, 6, 5] },
    { label: 'i-VI-VII', degrees: [1, 6, 7] },
    { label: 'i-iv-VII-III', degrees: [1, 4, 7, 3] },
  ],
};
