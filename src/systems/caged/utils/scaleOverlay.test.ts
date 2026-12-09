import { describe, it, expect } from 'vitest';
import { isInRanges, pentatonicBoxRanges, positionKey } from './scaleOverlay';
import { BLUE_NOTE } from '../constants/scales';
import { buildCagedPositions } from '@/shared/utils/cagedPositions';
import {
  FRETBOARD_CONSTANTS,
  STANDARD_TUNING,
  absoluteOpenPitches,
  isPentatonicNote,
} from '@/shared/utils/musicTheory';

// String indices: 0 = high E, 1 = B, 2 = G, 3 = D, 4 = A, 5 = low E
describe('absoluteOpenPitches', () => {
  it('produces octave-aware ascending pitches (low string lowest)', () => {
    const abs = absoluteOpenPitches(STANDARD_TUNING);
    expect(abs).toHaveLength(6);
    // High E (index 0) is the highest open string, low E (index 5) the lowest.
    expect(abs[0]).toBeGreaterThan(abs[5]);
    // Each thinner string is strictly higher than the next thicker one.
    for (let i = 0; i < abs.length - 1; i++) {
      expect(abs[i]).toBeGreaterThan(abs[i + 1]);
    }
  });

  it('spaces the two E strings exactly two octaves apart', () => {
    const abs = absoluteOpenPitches(STANDARD_TUNING);
    expect(abs[0] - abs[5]).toBe(24);
  });

  it('encodes real string intervals (perfect fourths with a G→B major third)', () => {
    const abs = absoluteOpenPitches(STANDARD_TUNING);
    // From low E up: E-A, A-D, D-G are perfect fourths (5), G-B is a third (4),
    // B-E is a perfect fourth (5).
    expect(abs[4] - abs[5]).toBe(5); // low E -> A
    expect(abs[3] - abs[4]).toBe(5); // A -> D
    expect(abs[2] - abs[3]).toBe(5); // D -> G
    expect(abs[1] - abs[2]).toBe(4); // G -> B
    expect(abs[0] - abs[1]).toBe(5); // B -> high E
  });
});

describe('positionKey', () => {
  it('builds a stable string-fret key', () => {
    expect(positionKey(2, 13)).toBe('2-13');
  });
});

describe('pentatonicBoxRanges', () => {
  it('offsets the box pattern by the shape base fret', () => {
    // Major E shape box spans -1..2 around its base; minor C shape box 0..4
    expect(pentatonicBoxRanges([{ shape: 'E', basePosition: 5 }], 'major')).toEqual([
      { start: 4, end: 7 },
    ]);
    expect(pentatonicBoxRanges([{ shape: 'C', basePosition: 3 }], 'minor')).toEqual([
      { start: 3, end: 7 },
    ]);
  });

  it('keeps the box on the neck at the open position', () => {
    expect(pentatonicBoxRanges([{ shape: 'E', basePosition: 0 }], 'major')).toEqual([
      { start: 0, end: 2 },
    ]);
  });

  it('gives one range per stacked shape', () => {
    const ranges = pentatonicBoxRanges(
      [
        { shape: 'E', basePosition: 5 },
        { shape: 'D', basePosition: 7 },
      ],
      'major'
    );
    expect(ranges).toEqual([
      { start: 4, end: 7 },
      { start: 6, end: 10 },
    ]);
  });
});

describe('isInRanges', () => {
  it('treats null as the whole neck', () => {
    expect(isInRanges(0, null)).toBe(true);
    expect(isInRanges(21, null)).toBe(true);
  });

  it('includes both ends of a range', () => {
    const ranges = [{ start: 4, end: 7 }];
    expect(isInRanges(4, ranges)).toBe(true);
    expect(isInRanges(7, ranges)).toBe(true);
    expect(isInRanges(3, ranges)).toBe(false);
    expect(isInRanges(8, ranges)).toBe(false);
  });
});

describe('blue note inside every pentatonic box', () => {
  it('draws at least one blue note in each box, for every root and quality', () => {
    for (let root = 0; root < 12; root++) {
      for (const quality of ['major', 'minor'] as const) {
        const blue = [BLUE_NOTE[quality].interval];
        for (const entry of buildCagedPositions(root)) {
          const [{ start, end }] = pentatonicBoxRanges([entry], quality);
          let found = false;
          for (let stringIndex = 0; stringIndex < STANDARD_TUNING.length && !found; stringIndex++) {
            for (
              let fret = start;
              fret <= Math.min(end, FRETBOARD_CONSTANTS.MAX_FRET) && !found;
              fret++
            ) {
              found = isPentatonicNote(stringIndex, fret, root, blue);
            }
          }
          expect(found, `root ${root} ${quality} ${entry.shape}@${entry.basePosition}`).toBe(true);
        }
      }
    }
  });
});
