/**
 * What the neck draws at each string and fret. A page describes its layers,
 * `buildNeckDots` decides which one shows at each position, and
 * `FretboardDisplay` draws the result without rules of its own.
 */

import { FRETBOARD_CONSTANTS, type FretCount } from '../constants/fretboard';
import { STANDARD_TUNING } from './musicTheory';
import { fretKey } from './fretPositions';

/** A note of the page's own pattern: a chord shape, mode, voicing or arpeggio */
export interface PatternNote {
  /** One colour per pattern covering the note; several split the dot */
  colors: readonly string[];
  /** Text spoken and drawn for the note, e.g. a chord tone like "♭3" */
  label?: string;
  /**
   * Marks a key note, such as the root, with a ring. The mark ("R", "M") is drawn
   * on a fret dot that has no label; an open string keeps its letter.
   */
  key?: string;
  /** Words added to the screen reader label, e.g. the chord a note belongs to */
  description?: string;
}

/** A note drawn outside the pattern in its own colour, such as the blues ♭5 */
interface AccentNote {
  label: string;
  /** What the note is, for screen readers, e.g. "Blue note" */
  name: string;
}

/** Positions are keyed by `fretKey(stringIndex, fret)`; a layer left out is not drawn */
export interface NeckLayers {
  pattern: ReadonlyMap<string, PatternNote>;
  accent?: ReadonlyMap<string, AccentNote>;
  /** The pentatonic overlay, drawn in green */
  overlay?: ReadonlySet<string>;
  /** The scale overlay, drawn in violet */
  scale?: ReadonlySet<string>;
}

/** The overlays a dot carries as rings, innermost first: key, overlay, scale */
interface NeckRings {
  key: boolean;
  overlay: boolean;
  scale: boolean;
}

export type NeckDot =
  | {
      body: 'pattern';
      colors: readonly string[];
      /** Spoken, and drawn in place of an open string's letter */
      label?: string;
      /** Drawn on a fret dot: the label, else the key mark, else nothing */
      text: string;
      rings: NeckRings;
      description?: string;
    }
  | { body: 'accent'; label: string; name: string; rings: NeckRings }
  | { body: 'overlay'; rings: NeckRings }
  | { body: 'scale'; rings: NeckRings };

const NO_RINGS: NeckRings = { key: false, overlay: false, scale: false };

/**
 * The one dot at each position that draws anything. A pattern note wins over an
 * accent, an accent over the pentatonic overlay, and the overlay over the scale;
 * each overlay the winner covers becomes a ring around it.
 */
export function buildNeckDots(layers: NeckLayers): Map<string, NeckDot> {
  const { pattern, accent, overlay, scale } = layers;
  const keys = new Set([
    ...pattern.keys(),
    ...(accent?.keys() ?? []),
    ...(overlay ?? []),
    ...(scale ?? []),
  ]);
  const dots = new Map<string, NeckDot>();
  for (const key of keys) {
    const inOverlay = overlay?.has(key) ?? false;
    const inScale = scale?.has(key) ?? false;
    const note = pattern.get(key);
    const accentNote = accent?.get(key);
    if (note) {
      dots.set(key, {
        body: 'pattern',
        colors: note.colors,
        label: note.label,
        text: note.label ?? note.key ?? '',
        rings: { key: note.key !== undefined, overlay: inOverlay, scale: inScale },
        description: note.description,
      });
    } else if (accentNote) {
      dots.set(key, { body: 'accent', ...accentNote, rings: { ...NO_RINGS, scale: inScale } });
    } else if (inOverlay) {
      dots.set(key, { body: 'overlay', rings: { ...NO_RINGS, scale: inScale } });
    } else {
      dots.set(key, { body: 'scale', rings: NO_RINGS });
    }
  }
  return dots;
}

/** Every position on a neck of `fretCount` frets, open strings included, where `test` holds */
export function positionsWhere(
  test: (stringIndex: number, fret: number) => boolean,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): Set<string> {
  const keys = new Set<string>();
  for (let stringIndex = 0; stringIndex < STANDARD_TUNING.length; stringIndex++) {
    for (let fret = 0; fret <= fretCount; fret++) {
      if (test(stringIndex, fret)) keys.add(fretKey(stringIndex, fret));
    }
  }
  return keys;
}
