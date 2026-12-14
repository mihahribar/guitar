/**
 * Small helpers the pattern pages share for placing notes on the neck.
 */

import { UI_CONSTANTS } from '../constants/fretboard';

/** Stable string-fret key for membership lookups, e.g. `2-13` */
export function fretKey(stringIndex: number, fret: number): string {
  return `${stringIndex}-${fret}`;
}

/**
 * Map each fretboard position to the ids of the patterns covering it, each id
 * once and in numeric order, so a shared note splits its colour the same way
 * whichever pattern was drawn first.
 */
export function coverageMap<
  Item extends { notes: readonly { stringIndex: number; fret: number }[] },
  Id extends number,
>(patterns: readonly Item[], idOf: (pattern: Item) => Id): Map<string, Id[]> {
  const map = new Map<string, Id[]>();
  for (const pattern of patterns) {
    const id = idOf(pattern);
    for (const { stringIndex, fret } of pattern.notes) {
      const key = fretKey(stringIndex, fret);
      const ids = map.get(key);
      if (!ids) map.set(key, [id]);
      else if (!ids.includes(id)) ids.push(id);
    }
  }
  for (const ids of map.values()) ids.sort((a, b) => a - b);
  return map;
}

/** Lowest and highest of the given frets, or nothing when there are none */
export function fretSpan(frets: readonly number[]): [number, number] | undefined {
  return frets.length > 0 ? [Math.min(...frets), Math.max(...frets)] : undefined;
}

/** The fret to scroll the neck to: the middle of `range`, or nothing to leave it alone */
export function centerFret(range: readonly [number, number] | undefined): number | undefined {
  return range ? (range[0] + range[1]) / 2 : undefined;
}

/**
 * The item whose position is nearest `target`. The first of equals wins, so a
 * list that runs up the neck gives the lower one on a tie.
 */
export function nearest<T>(
  items: readonly T[],
  positionOf: (item: T) => number,
  target: number
): T | undefined {
  let best: T | undefined;
  let bestDistance = Infinity;
  for (const item of items) {
    const distance = Math.abs(positionOf(item) - target);
    if (distance < bestDistance) {
      best = item;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * The strings an inlay dot sits just below at `fret`, by string index with high e
 * at 0: below G (between G and D) on a single-dot fret, below B and below D at the
 * octave, and none on a fret without a marker.
 */
export function inlayStrings(fret: number): readonly number[] {
  if (!(UI_CONSTANTS.FRET_MARKERS as readonly number[]).includes(fret)) return [];
  return fret % 12 === 0 ? [1, 3] : [2];
}
