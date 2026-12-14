import { describe, it, expect } from 'vitest';
import { CAGED_SHAPE_DATA } from '../constants/cagedShapes';
import { CHORD_TYPES } from '../constants/chordTypes';
import type { ChordShape } from '../types/chordShape';
import { cagedShapeOf, expandShapeFrets, shapeFret } from './cagedPositions';
import { findVoicings, shapePosition } from './chordShapes';

describe('shapeFret', () => {
  it('keeps a muted string muted wherever the shape sits', () => {
    expect(shapeFret(-1, 0)).toBe(-1);
    expect(shapeFret(-1, 7)).toBe(-1);
  });

  it('puts a pattern 0 on the open string at the nut and on the barre above it', () => {
    expect(shapeFret(0, 0)).toBe(0);
    expect(shapeFret(0, 5)).toBe(5);
  });

  it('moves a fretted note up with the shape', () => {
    expect(shapeFret(3, 0)).toBe(3);
    expect(shapeFret(3, 5)).toBe(8);
  });
});

describe('expandShapeFrets', () => {
  // C shape, high E first: 0 1 0 2 3, low E muted
  const { pattern } = CAGED_SHAPE_DATA.C;

  it('plays the open C chord at the nut, without the muted low E', () => {
    expect(expandShapeFrets(pattern, 0)).toEqual([0, 1, 0, 2, 3]);
  });

  it('barres the open strings when the shape moves up', () => {
    // D major in the C shape, barre at fret 2
    expect(expandShapeFrets(pattern, 2)).toEqual([2, 3, 2, 4, 5]);
  });
});

describe('cagedShapeOf', () => {
  const type = (suffix: string) => CHORD_TYPES.find((chord) => chord.suffix === suffix)!;
  /** Low E first, as a chord chart writes it */
  const frets = (...lowToHigh: (number | null)[]): ChordShape => [...lowToHigh].reverse();

  it('names the five shapes the finder gives for C major', () => {
    const named = findVoicings({ root: 0, type: type(''), bass: 0 })
      .map((shape) => [shapePosition(shape), cagedShapeOf(shape, 0, 'major')])
      .filter(([, letter]) => letter);
    expect(named.slice(0, 5)).toEqual([
      [0, 'C'],
      [3, 'A'],
      [5, 'G'],
      [8, 'E'],
      [10, 'D'],
    ]);
  });

  it('gives every major and minor chord all five shapes from the finder', () => {
    for (const quality of ['major', 'minor'] as const) {
      for (let root = 0; root < 12; root++) {
        const letters = findVoicings({
          root,
          type: type(quality === 'major' ? '' : 'm'),
          bass: root,
        })
          .map((shape) => cagedShapeOf(shape, root, quality))
          .filter(Boolean);
        expect(new Set(letters), `${root} ${quality}`).toEqual(new Set(['C', 'A', 'G', 'E', 'D']));
      }
    }
  });

  it('plays the minor G shape with its muted B string', () => {
    // Am at fret 2: the search alone found 5 3 2 2 5 x, which is no CAGED shape
    const am = findVoicings({ root: 9, type: type('m'), bass: 9 });
    expect(am).toContainEqual(frets(5, 3, 2, 2, null, 5));
    expect(cagedShapeOf(frets(5, 3, 2, 2, null, 5), 9, 'minor')).toBe('G');
  });

  it('names the minor shapes with their own patterns', () => {
    // Am at the nut, Am as an E-shape barre at 5, Dm as the D shape at the nut
    expect(cagedShapeOf(frets(null, 0, 2, 2, 1, 0), 9, 'minor')).toBe('A');
    expect(cagedShapeOf(frets(5, 7, 7, 5, 5, 5), 9, 'minor')).toBe('E');
    expect(cagedShapeOf(frets(null, null, 0, 2, 3, 1), 2, 'minor')).toBe('D');
    // A major shape played as minor is no minor shape
    expect(cagedShapeOf(frets(null, 0, 2, 2, 2, 0), 9, 'minor')).toBeUndefined();
  });

  it('names a barre chord that leaves out a string', () => {
    // F as an E-shape barre without the high E
    expect(cagedShapeOf(frets(1, 3, 3, 2, 1, null), 5, 'major')).toBe('E');
  });

  it('leaves three-string fragments and other shapes unnamed', () => {
    expect(cagedShapeOf(frets(null, null, null, 5, 5, 3), 0, 'major')).toBeUndefined();
    // C with the 5th on top at fret 3 of the high E: no CAGED shape plays that
    expect(cagedShapeOf(frets(null, 3, 2, 0, 1, 3), 0, 'major')).toBeUndefined();
  });
});
