import type { KeyMode } from '@/shared/utils/keys';
import { describe, expect, it } from 'vitest';
import type { Voicing } from '@/shared/types/voicing';
import { FAMILIES, FAMILY_ORDER } from '../system';
import type { Degree, Family } from '../types';
import { chordInKey, PRESETS } from './harmony';
import { nearestVoicing } from '@/shared/utils/voicings';
import { moveCost, positionMove, voiceLeadLoop } from './voiceLeading';

function sequencesFor(
  key: number,
  degrees: readonly Degree[],
  family: Family,
  set: string,
  mode: KeyMode = 'major'
) {
  return degrees.map((degree) =>
    FAMILIES[family].sequence(chordInKey(key, mode, degree, family), set)
  );
}

type Cost = (a: Voicing, b: Voicing) => number;

/** Total move around the loop, last chord back to the first included */
function loopCost(path: readonly Voicing[], cost: Cost = moveCost): number {
  return path.reduce((sum, voicing, i) => sum + cost(voicing, path[(i + 1) % path.length]), 0);
}

/** The cheapest loop cost over every path, found by trying them all */
function bruteForceCost(
  sequences: readonly (readonly Voicing[])[],
  start: Voicing,
  cost: Cost
): number {
  let best = Infinity;
  const walk = (path: Voicing[]) => {
    if (path.length === sequences.length) {
      best = Math.min(best, loopCost(path, cost));
      return;
    }
    for (const voicing of sequences[path.length]) walk([...path, voicing]);
  };
  walk([start]);
  return best;
}

const frets = (path: readonly Voicing[]) => path.map((v) => v.notes.map((n) => n.fret));

describe('moveCost', () => {
  it('sums the fret distance on each string', () => {
    const [dm, g] = sequencesFor(0, [2, 5], 'triads', 'DGB');
    expect(moveCost(dm[0], g[0])).toBe(
      dm[0].notes.reduce((sum, n, s) => sum + Math.abs(n.fret - g[0].notes[s].fret), 0)
    );
    expect(moveCost(dm[0], dm[0])).toBe(0);
  });
});

describe('nearestVoicing', () => {
  const [c] = sequencesFor(0, [1], 'triads', 'GBE');

  it('picks the voicing whose position is nearest the fret', () => {
    for (const voicing of c) expect(nearestVoicing(c, voicing.position)).toBe(voicing);
  });

  it('picks the lower voicing on a tie and snaps frets past the ends', () => {
    const [a, b] = c;
    const middle = (a.position + b.position) / 2;
    expect(nearestVoicing(c, middle)).toBe(a);
    expect(nearestVoicing(c, 99)).toBe(c[c.length - 1]);
    expect(nearestVoicing([], 5)).toBeUndefined();
  });
});

describe('voiceLeadLoop', () => {
  const cases = FAMILY_ORDER.flatMap((family) =>
    FAMILIES[family].stringSets.flatMap((set) =>
      [0, 5, 7, 10].flatMap((key) =>
        (['major', 'minor'] as const).flatMap((mode) =>
          PRESETS[mode].map((preset) => ({ family, set: set.id, key, mode, preset }))
        )
      )
    )
  );

  it.each(cases)(
    '$preset.label in key $key $mode, $family on $set: every start finds the cheapest loop',
    ({ family, set, key, mode, preset }) => {
      const sequences = sequencesFor(key, preset.degrees, family, set, mode);
      const cost = FAMILIES[family].moveCost;
      for (const start of sequences[0]) {
        const path = voiceLeadLoop(sequences, start, cost);
        expect(path).toHaveLength(preset.degrees.length);
        expect(path[0]).toBe(start);
        path.forEach((voicing, i) => expect(sequences[i]).toContain(voicing));
        expect(loopCost(path, cost)).toBe(bruteForceCost(sequences, start, cost));
      }
    }
  );

  it('gives the same path for the same input', () => {
    const sequences = sequencesFor(0, [1, 6, 4, 5], 'sevenths', 'dgbe');
    const first = voiceLeadLoop(sequences, sequences[0][2]);
    expect(voiceLeadLoop(sequences, sequences[0][2])).toEqual(first);
  });

  it('holds still on a repeated chord', () => {
    const sequences = sequencesFor(0, [1, 1, 4, 5], 'triads', 'DGB');
    const path = voiceLeadLoop(sequences, sequences[0][1]);
    expect(path[1]).toEqual(path[0]);
    expect(moveCost(path[0], path[1])).toBe(0);
  });

  it('returns the start alone for one chord and nothing when a chord has no voicing', () => {
    const [c] = sequencesFor(0, [1], 'triads', 'DGB');
    expect(voiceLeadLoop([c], c[0])).toEqual([c[0]]);
    expect(voiceLeadLoop([c, []], c[0])).toEqual([]);
  });

  it('plays ii-V-I in C on D-G-B from Dm at the 3rd fret', () => {
    // Frets on the D, G and B strings, checked on a guitar:
    // Dm 3-2-3 (F A D), G 5-4-3 (G B D), C 5-5-5 (G C E, the G held over)
    const sequences = sequencesFor(0, [2, 5, 1], 'triads', 'DGB');
    const start = nearestVoicing(sequences[0], 3);
    expect(start).toBeDefined();
    const path = voiceLeadLoop(sequences, start!);
    expect(frets(path)).toEqual([
      [3, 2, 3],
      [5, 4, 3],
      [5, 5, 5],
    ]);
    expect(loopCost(path)).toBe(4 + 3 + 7);
  });

  it('plays I-IV-V in C as full chords at the nut from the open C', () => {
    // Low E first: C x32010, F 10321x (F A F A C), G 320003, all open position
    const sequences = sequencesFor(0, [1, 4, 5], 'chords', 'all');
    const path = voiceLeadLoop(sequences, sequences[0][0], positionMove);
    const lowEFirst = (voicing: Voicing) =>
      [5, 4, 3, 2, 1, 0]
        .map((s) => voicing.notes.find((note) => note.stringIndex === s)?.fret ?? 'x')
        .join('');
    expect(path.map(lowEFirst)).toEqual(['x32010', '10321x', '320003']);
  });

  it('plays I-IV-V in C as full chords around the 8th fret from the E-shape C', () => {
    const sequences = sequencesFor(0, [1, 4, 5], 'chords', 'all');
    const start = nearestVoicing(sequences[0], 8)!;
    const path = voiceLeadLoop(sequences, start, positionMove);
    expect(path.map((voicing) => voicing.position)).toEqual([8, 8, 7]);
  });
});
