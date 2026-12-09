/**
 * Voice leading on one string set: pick each chord's voicing so the fingers
 * move as little as possible from chord to chord, around the whole loop.
 */

import type { Voicing } from '@/shared/types/voicing';

/**
 * Frets the fingers travel between two voicings on the same string set: the
 * distance on each string, summed. On one set that equals the semitones each
 * voice moves.
 */
export function moveCost(a: Voicing, b: Voicing): number {
  return a.notes.reduce((sum, note, s) => sum + Math.abs(note.fret - b.notes[s].fret), 0);
}

/** The voicing whose position is nearest `fret`; the lower one wins a tie */
export function nearestVoicing<V extends Voicing>(
  sequence: readonly V[],
  fret: number
): V | undefined {
  let best: V | undefined;
  // Sequences run up the neck, so keeping the first of equals keeps the lower one
  for (const voicing of sequence) {
    if (!best || Math.abs(voicing.position - fret) < Math.abs(best.position - fret)) {
      best = voicing;
    }
  }
  return best;
}

/** Total move, then total distance from the first chord: compared in that order */
type Cost = readonly [move: number, drift: number];

const cheaper = (a: Cost, b: Cost) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);

interface Step<V> {
  voicing: V;
  cost: Cost;
  /** Index of the previous chord's voicing on the cheapest way here */
  from: number;
}

/**
 * One voicing per chord, with the first chord fixed at `start` and the rest
 * chosen to minimise the total move around the loop, last chord back to the
 * first included. Ties go to the path staying nearer the first chord, then to
 * the voicing lower on the neck, so the same input always gives the same path.
 *
 * @param sequences - Every voicing of each chord on the string set, ordered up the neck
 * @param start - The first chord's voicing
 * @returns One voicing per chord, or an empty list if a chord has no voicing
 */
export function voiceLeadLoop<V extends Voicing>(
  sequences: readonly (readonly V[])[],
  start: V
): V[] {
  if (sequences.some((sequence) => sequence.length === 0)) return [];
  if (sequences.length <= 1) return [start];

  const drift = (voicing: V) => Math.abs(voicing.position - start.position);
  const layers: Step<V>[][] = [[{ voicing: start, cost: [0, 0], from: -1 }]];

  for (const sequence of sequences.slice(1)) {
    const previous = layers[layers.length - 1];
    layers.push(
      sequence.map((voicing) =>
        previous
          .map((step, from): Step<V> => ({
            voicing,
            from,
            cost: [step.cost[0] + moveCost(step.voicing, voicing), step.cost[1] + drift(voicing)],
          }))
          .reduce((best, option) => (cheaper(option.cost, best.cost) ? option : best))
      )
    );
  }

  // Close the loop: the last chord moves back to the first
  const closed = layers[layers.length - 1].map((step, index): Step<V> & { index: number } => ({
    ...step,
    index,
    cost: [step.cost[0] + moveCost(step.voicing, start), step.cost[1]],
  }));
  let index = closed.reduce((best, option) =>
    cheaper(option.cost, best.cost) ? option : best
  ).index;

  const path: V[] = [];
  for (let layer = layers.length - 1; layer >= 0; layer--) {
    const step = layers[layer][index];
    path.unshift(step.voicing);
    index = step.from;
  }
  return path;
}
