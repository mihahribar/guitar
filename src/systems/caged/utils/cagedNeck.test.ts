import { describe, expect, it } from 'vitest';
import { CAGED_SHAPES_BY_QUALITY } from '@/shared/constants/cagedShapes';
import { fretKey } from '@/shared/utils/fretPositions';
import type { CAGEDPosition } from '../types';
import { cagedNeckLayers, cagedPattern } from './cagedNeck';

const C = 0;
const COLOR = {
  C: CAGED_SHAPES_BY_QUALITY.major.C.color,
  A: CAGED_SHAPES_BY_QUALITY.major.A.color,
};
const C_SHAPE: CAGEDPosition = { shape: 'C', basePosition: 0 };
const A_SHAPE: CAGEDPosition = { shape: 'A', basePosition: 3 };

describe('cagedPattern', () => {
  it('plays the open strings the shape plays and leaves muted ones out', () => {
    const pattern = cagedPattern(C, 'major', [C_SHAPE]);
    // The open C shape plays the high E and G strings open; the low E is muted
    expect(pattern.get(fretKey(0, 0))).toEqual({ colors: [COLOR.C], key: undefined });
    expect(pattern.get(fretKey(2, 0))).toEqual({ colors: [COLOR.C], key: undefined });
    expect(pattern.has(fretKey(5, 0))).toBe(false);
  });

  it('has nothing above the shapes', () => {
    expect(cagedPattern(C, 'major', [C_SHAPE, A_SHAPE]).has(fretKey(0, 20))).toBe(false);
  });

  it('splits a note two shapes share, in the order they come, and marks the root', () => {
    // C on the A string, fret 3, is the root of both the C shape and the A shape at fret 3
    const pattern = cagedPattern(C, 'major', [C_SHAPE, A_SHAPE]);
    expect(pattern.get(fretKey(4, 3))).toEqual({ colors: [COLOR.C, COLOR.A], key: 'R' });
  });

  it('names a shape once when it is listed twice', () => {
    const pattern = cagedPattern(C, 'major', [C_SHAPE, C_SHAPE]);
    expect(pattern.get(fretKey(4, 3))?.colors).toEqual([COLOR.C]);
  });
});

describe('cagedNeckLayers', () => {
  const view = {
    root: C,
    chordQuality: 'major' as const,
    entries: [C_SHAPE],
    showAllShapes: false,
    showPentatonic: false,
    showBlues: false,
    showScale: false,
    selectedScale: 'major' as const,
    fretCount: 21 as const,
  };

  it('leaves out every overlay that is off', () => {
    const layers = cagedNeckLayers(view);
    expect([layers.overlay, layers.accent, layers.scale]).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('keeps the blues off while the pentatonic is off', () => {
    expect(cagedNeckLayers({ ...view, showBlues: true }).accent).toBeUndefined();
  });

  it('boxes the pentatonic around the selected shape, and spreads it over the whole neck', () => {
    const boxed = cagedNeckLayers({ ...view, showPentatonic: true }).overlay;
    const whole = cagedNeckLayers({ ...view, showPentatonic: true, showAllShapes: true }).overlay;
    expect(boxed?.has(fretKey(0, 15))).toBe(false);
    expect(whole?.has(fretKey(0, 15))).toBe(true);
  });

  it('names the blue note for screen readers', () => {
    const accent = cagedNeckLayers({ ...view, showPentatonic: true, showBlues: true }).accent;
    // E♭, the ♭3 of C, on the D string at fret 1
    expect(accent?.get(fretKey(3, 1))).toEqual({ label: '♭3', name: 'Blue note' });
  });
});
