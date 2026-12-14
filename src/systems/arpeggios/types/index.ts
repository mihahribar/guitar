import type { FretCount } from '@/shared/constants/fretboard';
import type { ChordType, StringIndex } from '@/shared/types/core';
import type { ArpeggioType } from '../constants/types';

/** One arpeggio note: a chord tone at a string and fret */
export interface ArpeggioNote {
  stringIndex: StringIndex;
  fretNumber: number;
  /** Chord-tone label, e.g. R, ♭3, 5, ♭7 */
  toneLabel: string;
}

/** Every chord tone inside one CAGED shape's fret window */
export interface ArpeggioPosition {
  shape: ChordType;
  /** Base fret of the CAGED shape the window comes from (0 = open form) */
  basePosition: number;
  notes: ArpeggioNote[];
}

export interface ArpeggiosState {
  root: number;
  quality: ArpeggioType;
  /** Selected shapes in C A G E D order, never empty */
  shapes: ChordType[];
  /** Base fret the selection is anchored near; snaps to a real position */
  anchorFret: number;
  wholeNeck: boolean;
  showAllNotes: boolean;
  /** Frets on the player's neck; from the settings, never from a link */
  fretCount: FretCount;
}
