import { CAGED_SHAPE_DATA, FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import { CHORD_TYPES } from '@/shared/constants/chordTypes';
import {
  INVERSIONS as SEVENTH_INVERSIONS,
  STRING_SETS as SEVENTH_SETS,
  STRING_SET_ORDER,
} from '@/shared/constants/sevenths';
import {
  INVERSIONS as TRIAD_INVERSIONS,
  STRING_SETS as TRIAD_SETS,
} from '@/shared/constants/triads';
import type { SeventhQuality } from '@/shared/types/sevenths';
import type { TriadQuality } from '@/shared/types/triads';
import type { ChordShape } from '@/shared/types/chordShape';
import type { StringIndex } from '@/shared/types/core';
import type { InversionInfo, Voicing } from '@/shared/types/voicing';
import { cagedShapeOf } from '@/shared/utils/cagedPositions';
import { findVoicings, shapePosition } from '@/shared/utils/chordShapes';
import { getNoteAtFret, STRING_NAMES } from '@/shared/utils/musicTheory';
import { buildSequence as buildSevenths, mutedStrings } from '@/shared/utils/sevenths';
import { buildSequence as buildTriads } from '@/shared/utils/triads';
import type { Family } from './types';
import type { KeyChord } from './utils/harmony';
import { moveCost, positionMove } from './utils/voiceLeading';

/** One string set chip; `id` is also the set's name in a link */
interface FamilyStringSet {
  id: string;
  /** Chip text, e.g. "DGB" or "E·DGB" */
  label: string;
  ariaLabel: string;
}

/** What differs between harmonizing into triads and into seventh chords */
interface FamilyInfo {
  /** Switch text */
  label: string;
  /** Value of `chords=` in a link */
  linkValue: string;
  /** Lowest set first; ↑ moves one step along this list */
  stringSets: readonly FamilyStringSet[];
  defaultSet: string;
  /**
   * Colour and name of each kind of voicing, indexed by `Voicing.inversion`:
   * the inversions of the Triads and 7ths pages, or the CAGED shapes
   */
  inversions: readonly InversionInfo[];
  /** The kind of voicing as the caption words it, e.g. "1st inversion" or "E shape" */
  describe: (kind: InversionInfo) => string;
  /** Every voicing of a chord on a set, ordered up the neck */
  sequence: (chord: KeyChord, set: string) => Voicing[];
  /** What voice leading minimises between two voicings */
  moveCost: (a: Voicing, b: Voicing) => number;
}

const lowerCase = (kind: InversionInfo) => kind.name.toLowerCase();

const stringNames = (strings: readonly number[]) => strings.map((s) => STRING_NAMES[s]).join(' ');

/** The five CAGED shapes in CAGED order, then every other shape */
const CHORD_SHAPE_KINDS: readonly InversionInfo[] = [
  ...FULL_CAGED_SEQUENCE.map((letter) => ({
    name: `${letter} shape`,
    short: letter,
    color: CAGED_SHAPE_DATA[letter].color,
  })),
  { name: 'Other shape', short: '·', color: '#9CA3AF' },
];

/** Chord-type suffix of each triad quality, as the Chords page names them */
const FULL_CHORD_SUFFIX: Record<TriadQuality, string> = {
  major: '',
  minor: 'm',
  diminished: 'dim',
  augmented: 'aug',
};

/** A found chord shape as a voicing: its sounding strings, thickest first like the others */
function shapeToVoicing(shape: ChordShape, chord: KeyChord): Voicing {
  const quality = chord.quality === 'major' || chord.quality === 'minor' ? chord.quality : null;
  const letter = quality ? cagedShapeOf(shape, chord.root, quality) : undefined;
  return {
    inversion: letter ? FULL_CAGED_SEQUENCE.indexOf(letter) : FULL_CAGED_SEQUENCE.length,
    position: shapePosition(shape),
    notes: shape
      .flatMap((fret, string) => {
        if (fret === null) return [];
        const stringIndex = string as StringIndex;
        const pitchClass = getNoteAtFret(stringIndex, fret);
        const semitones = (pitchClass - chord.root + 12) % 12;
        return [{ stringIndex, fret, pitchClass, tone: chord.info.intervals.indexOf(semitones) }];
      })
      .reverse(),
  };
}

// The search takes a few milliseconds, and the reducer asks for the first chord on every action
const fullChordCache = new Map<string, Voicing[]>();

/** Every playable full shape of a triad, one per position, lowest first */
function fullChords(chord: KeyChord): Voicing[] {
  const cacheKey = `${chord.root}${chord.quality}`;
  let voicings = fullChordCache.get(cacheKey);
  if (!voicings) {
    const suffix = FULL_CHORD_SUFFIX[chord.quality as TriadQuality];
    const type = CHORD_TYPES.find((option) => option.suffix === suffix);
    voicings = type
      ? findVoicings({ root: chord.root, type, bass: chord.root }).map((shape) =>
          shapeToVoicing(shape, chord)
        )
      : [];
    fullChordCache.set(cacheKey, voicings);
  }
  return voicings;
}

// Triad sets go by their chip labels in a link, as on the Triads page: set=DGB
const TRIAD_LOW: ReadonlyMap<string, (typeof TRIAD_SETS)[number]['low']> = new Map(
  TRIAD_SETS.map((set) => [set.label, set.low])
);

export const FAMILIES: Record<Family, FamilyInfo> = {
  triads: {
    label: 'Triads',
    linkValue: '3',
    stringSets: TRIAD_SETS.map((set) => ({
      id: set.label,
      label: set.label,
      ariaLabel: `Strings ${stringNames([set.low, set.low - 1, set.low - 2])}`,
    })),
    defaultSet: 'DGB',
    inversions: TRIAD_INVERSIONS,
    describe: lowerCase,
    moveCost,
    sequence: (chord, set) =>
      buildTriads(chord.root, chord.quality as TriadQuality, TRIAD_LOW.get(set) ?? 3),
  },
  // Seventh chord sets go by their ids in a link, as on the 7ths page: set=adgb
  sevenths: {
    label: '7ths',
    linkValue: '7',
    stringSets: STRING_SET_ORDER.map((id) => {
      const set = SEVENTH_SETS[id];
      const muted = mutedStrings(set).map((s) => `${STRING_NAMES[s]} string muted, `);
      return {
        id,
        label: set.label,
        ariaLabel: `Strings ${stringNames(set.strings)}, ${muted.join('')}${set.voicing.toLowerCase()}`,
      };
    }),
    defaultSet: 'adgb',
    inversions: SEVENTH_INVERSIONS,
    describe: lowerCase,
    moveCost,
    sequence: (chord, set) =>
      buildSevenths(
        chord.root,
        chord.quality as SeventhQuality,
        STRING_SET_ORDER.find((id) => id === set) ?? 'adgb'
      ),
  },
  // Full chords use every string the shape needs, so they have one "set"
  chords: {
    label: 'Full',
    linkValue: 'full',
    stringSets: [{ id: 'all', label: 'All', ariaLabel: 'Every string the chord shape needs' }],
    defaultSet: 'all',
    inversions: CHORD_SHAPE_KINDS,
    describe: (kind) => kind.name,
    moveCost: positionMove,
    sequence: (chord) => fullChords(chord),
  },
};

export const FAMILY_ORDER: readonly Family[] = ['triads', 'sevenths', 'chords'];
