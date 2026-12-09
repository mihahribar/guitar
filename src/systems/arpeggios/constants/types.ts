/**
 * Arpeggio types: the four triads and the five seventh chords. The ids are the
 * shared quality ids, so `type=minor` and `type=min7` read like the Triads and
 * 7ths links. They are part of shared links: renaming one breaks links already
 * sent.
 */

import {
  SEVENTH_QUALITIES,
  QUALITY_ORDER as SEVENTH_QUALITY_ORDER,
} from '@/shared/constants/sevenths';
import type { SeventhQuality } from '@/shared/types/sevenths';
import { TRIAD_QUALITIES, QUALITY_ORDER as TRIAD_QUALITY_ORDER } from '@/shared/constants/triads';
import type { TriadQuality } from '@/shared/types/triads';
import { CHROMATIC_TO_NOTE_NAME } from '@/shared/utils/musicTheory';

export type ArpeggioType = TriadQuality | SeventhQuality;

interface ArpeggioTypeInfo {
  name: string;
  /** Text on the type chip: Maj, Min … for triads, maj7, 7 … for sevenths */
  short: string;
  /** Semitones above the root of every chord tone */
  intervals: readonly number[];
  /** Label of each chord tone, in the order of `intervals` */
  toneLabels: readonly string[];
}

export const ARPEGGIO_TYPES: Record<ArpeggioType, ArpeggioTypeInfo> = {
  ...TRIAD_QUALITIES,
  ...SEVENTH_QUALITIES,
};

export type ArpeggioFamily = 'triads' | 'sevenths';

/** The Chords switch: label and types of each family, as on the Progressions page */
export const ARPEGGIO_FAMILIES: Record<
  ArpeggioFamily,
  { label: string; types: readonly ArpeggioType[] }
> = {
  triads: { label: 'Triads', types: TRIAD_QUALITY_ORDER },
  sevenths: { label: '7ths', types: SEVENTH_QUALITY_ORDER },
};

export const ARPEGGIO_FAMILY_ORDER: readonly ArpeggioFamily[] = ['triads', 'sevenths'];

/** Every type, triads first */
export const ARPEGGIO_TYPE_ORDER: readonly ArpeggioType[] = ARPEGGIO_FAMILY_ORDER.flatMap(
  (family) => ARPEGGIO_FAMILIES[family].types
);

export function familyOf(type: ArpeggioType): ArpeggioFamily {
  return type in TRIAD_QUALITIES ? 'triads' : 'sevenths';
}

/**
 * The type the other family lands on: a triad goes to the seventh built on it
 * and a seventh to the triad under it. Augmented has no seventh here, so it
 * goes to maj7, which keeps its root and major third.
 */
const COUNTERPART: Record<ArpeggioType, ArpeggioType> = {
  major: 'maj7',
  minor: 'min7',
  diminished: 'min7b5',
  augmented: 'maj7',
  maj7: 'major',
  dom7: 'major',
  min7: 'minor',
  min7b5: 'diminished',
  dim7: 'diminished',
};

/** `type` itself when it is in `family`, otherwise its counterpart there */
export function typeInFamily(type: ArpeggioType, family: ArpeggioFamily): ArpeggioType {
  return familyOf(type) === family ? type : COUNTERPART[type];
}

/** Chord name for headings and labels: "C minor" for a triad, "Cm7" for a seventh */
export function arpeggioChordName(root: number, type: ArpeggioType): string {
  const note = CHROMATIC_TO_NOTE_NAME[root];
  return type in TRIAD_QUALITIES
    ? `${note} ${TRIAD_QUALITIES[type as TriadQuality].name.toLowerCase()}`
    : `${note}${SEVENTH_QUALITIES[type as SeventhQuality].short}`;
}
