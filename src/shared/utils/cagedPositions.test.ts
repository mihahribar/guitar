import { describe, it, expect } from 'vitest';
import { CAGED_SHAPE_DATA } from '../constants/cagedShapes';
import { expandShapeFrets, shapeFret } from './cagedPositions';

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
