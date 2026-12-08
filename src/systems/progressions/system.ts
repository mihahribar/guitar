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
import type { InversionInfo, Voicing } from '@/shared/types/voicing';
import { STRING_NAMES } from '@/shared/utils/musicTheory';
import { buildSequence as buildSevenths, mutedStrings } from '@/shared/utils/sevenths';
import { buildSequence as buildTriads } from '@/shared/utils/triads';
import type { Family } from './types';
import type { KeyChord } from './utils/harmony';

/** One string set chip; `id` is also the set's name in a link */
export interface FamilyStringSet {
  id: string;
  /** Chip text, e.g. "DGB" or "E·DGB" */
  label: string;
  ariaLabel: string;
}

/** What differs between harmonizing into triads and into seventh chords */
export interface FamilyInfo {
  /** Switch text */
  label: string;
  /** Value of `chords=` in a link */
  linkValue: string;
  /** Lowest set first; ↑ moves one step along this list */
  stringSets: readonly FamilyStringSet[];
  defaultSet: string;
  /** Colour and name of each inversion, matching the Triads and 7ths pages */
  inversions: readonly InversionInfo[];
  /** Every voicing of a chord on a set, ordered up the neck */
  sequence: (chord: KeyChord, set: string) => Voicing[];
}

const stringNames = (strings: readonly number[]) => strings.map((s) => STRING_NAMES[s]).join(' ');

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
    sequence: (chord, set) =>
      buildSevenths(
        chord.root,
        chord.quality as SeventhQuality,
        STRING_SET_ORDER.find((id) => id === set) ?? 'adgb'
      ),
  },
};

export const FAMILY_ORDER: readonly Family[] = ['triads', 'sevenths'];
