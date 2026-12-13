import { describe, expect, it } from 'vitest';
import { getNoteAtFret } from '@/shared/utils/musicTheory';
import { moveToString, nearestFretOfPitchClass, semitonesOf, shapeTargets } from './intervals';

// String indexes: 0 high e, 1 B, 2 G, 3 D, 4 A, 5 low E
const C_ON_A = { stringIndex: 4, fret: 3 };

describe('moveToString', () => {
  it('walks C up the strings, crossing the G-B shift', () => {
    const onD = moveToString(C_ON_A, 3);
    expect(onD).toEqual({ stringIndex: 3, fret: 10 });
    const onG = moveToString(onD, 2);
    expect(onG).toEqual({ stringIndex: 2, fret: 5 });
    expect(moveToString(onG, 1)).toEqual({ stringIndex: 1, fret: 1 });
  });

  it('keeps the note from every string and fret to every string', () => {
    for (let from = 0; from < 6; from++) {
      for (let fret = 0; fret <= 21; fret++) {
        for (let to = 0; to < 6; to++) {
          const moved = moveToString({ stringIndex: from, fret }, to);
          expect(getNoteAtFret(to, moved.fret)).toBe(getNoteAtFret(from, fret));
        }
      }
    }
  });
});

describe('nearestFretOfPitchClass', () => {
  it('picks the C on the A string nearest the fret', () => {
    expect(nearestFretOfPitchClass(4, 0, 2)).toBe(3);
    expect(nearestFretOfPitchClass(4, 0, 12)).toBe(15);
  });
});

describe('semitonesOf', () => {
  it('flattens the 2nd, 3rd, 6th and 7th and keeps the 4th, 5th and octave perfect', () => {
    expect(semitonesOf([2, 3, 4, 5, 6, 7, 8], 'major')).toEqual([2, 4, 5, 7, 9, 11, 12]);
    expect(semitonesOf([2, 3, 4, 5, 6, 7, 8], 'minor')).toEqual([1, 3, 5, 7, 8, 10, 12]);
  });
});

describe('shapeTargets', () => {
  it('finds the major 3rds around C on the A string', () => {
    const spots = shapeTargets(C_ON_A, [4]).map(({ stringIndex, fret, below }) => [
      stringIndex,
      fret,
      below,
    ]);
    // Window frets 0-7. The open low E is the only E below the root
    expect(spots).toEqual([
      [0, 0, false],
      [1, 5, false],
      [3, 2, false],
      [4, 7, false],
      [5, 0, true],
    ]);
  });

  it('puts the 3rd on the same fret across G-B and a fret back elsewhere', () => {
    const across = (root: { stringIndex: number; fret: number }) =>
      shapeTargets(root, [4]).find((t) => t.stringIndex === root.stringIndex - 1)!.fret - root.fret;
    expect(across({ stringIndex: 2, fret: 5 })).toBe(0);
    expect(across({ stringIndex: 3, fret: 10 })).toBe(-1);
    expect(across(C_ON_A)).toBe(-1);
  });

  it('finds the octave everywhere in the window but on the root', () => {
    const targets = shapeTargets(C_ON_A, [12]);
    expect(targets.map(({ stringIndex, fret }) => [stringIndex, fret])).toEqual([
      [1, 1],
      [2, 5],
    ]);
  });
});
