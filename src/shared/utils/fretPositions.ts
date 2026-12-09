/**
 * Small helpers the pattern pages share for placing notes on the neck.
 */

/** Stable string-fret key for membership lookups, e.g. `2-13` */
export function fretKey(stringIndex: number, fret: number): string {
  return `${stringIndex}-${fret}`;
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
