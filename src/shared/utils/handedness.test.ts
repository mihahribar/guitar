import { describe, it, expect } from 'vitest';
import { fretCenterX, fretOrder, neckArrows, LABEL_COLUMN_WIDTH } from './handedness';

describe('fretOrder', () => {
  it('runs 1 to 21 for a right-handed player', () => {
    const order = fretOrder(false);
    expect(order).toHaveLength(21);
    expect(order[0]).toBe(1);
    expect(order[20]).toBe(21);
  });

  it('runs 21 to 1 for a left-handed player', () => {
    expect(fretOrder(true)).toEqual([...fretOrder(false)].reverse());
  });
});

describe('fretCenterX', () => {
  // 21 frets of 40px each plus the 32px label column
  const width = LABEL_COLUMN_WIDTH + 21 * 40;

  it('counts from the label column on the left when right-handed', () => {
    expect(fretCenterX(1, width, false)).toBe(32 + 20);
    expect(fretCenterX(12, width, false)).toBe(32 + 11 * 40 + 20);
    expect(fretCenterX(21, width, false)).toBe(32 + 20 * 40 + 20);
  });

  it('mirrors the neck, label column on the right, when left-handed', () => {
    expect(fretCenterX(21, width, true)).toBe(20);
    expect(fretCenterX(12, width, true)).toBe(9 * 40 + 20);
    expect(fretCenterX(1, width, true)).toBe(20 * 40 + 20);
  });
});

describe('neckArrows', () => {
  it('keeps the usual keys for a right-handed player', () => {
    expect(neckArrows(false)).toEqual({ down: 'ArrowLeft', up: 'ArrowRight' });
  });

  it('swaps them so the arrow matches the mirrored screen', () => {
    expect(neckArrows(true)).toEqual({ down: 'ArrowRight', up: 'ArrowLeft' });
  });
});

describe('a 24-fret neck', () => {
  it('runs frets 1 to 24, and 24 to 1 when left-handed', () => {
    expect(fretOrder(false, 24)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    expect(fretOrder(true, 24)[0]).toBe(24);
    expect(fretOrder(true, 24).at(-1)).toBe(1);
  });

  it('centres each fret in its own column, the 24th at the far end', () => {
    const width = LABEL_COLUMN_WIDTH + 24 * 40;
    expect(fretCenterX(24, width, false, 24)).toBe(32 + 23 * 40 + 20);
    // Left-handed, fret 24 is the first column and fret 1 sits beside the labels
    expect(fretCenterX(24, width, true, 24)).toBe(20);
    expect(fretCenterX(1, width, true, 24)).toBe(23 * 40 + 20);
  });
});
