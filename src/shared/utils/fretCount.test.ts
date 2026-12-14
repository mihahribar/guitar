/**
 * The walks on a 22- and a 24-fret neck. A longer neck only adds patterns
 * above fret 21, and every note of a new pattern is the note a real guitar
 * plays there: the open string plus one semitone per fret.
 */

import { describe, expect, it } from 'vitest';
import { CAGED_SHAPES_BY_QUALITY } from '../constants/cagedShapes';
import { FRET_COUNTS, MAJOR_SCALE_STEPS } from '../constants/fretboard';
import type { ChordQuality } from '../types/core';
import { buildCagedPositions, expandShapeFrets } from './cagedPositions';
import { STANDARD_TUNING, getNoteAtFret } from './musicTheory';
import { buildSequence as buildThreeNps } from '@/systems/three-nps/utils/threeNps';
import { buildSequence as buildArpeggios } from '@/systems/arpeggios/utils/arpeggios';
import { buildPositions, scaleById } from '@/systems/scales/utils/scales';

/** The note a real guitar sounds at a string and fret, worked out by hand */
const noteOnGuitar = (stringIndex: number, fret: number) =>
  (STANDARD_TUNING[stringIndex] + fret) % 12;

const D = 2;
const D_MAJOR_TRIAD = [2, 6, 9]; // D F# A
const C_MAJOR_SCALE = MAJOR_SCALE_STEPS.map((step) => step % 12);

describe('getNoteAtFret above fret 21', () => {
  it('matches the open string plus one semitone per fret on every string', () => {
    for (let stringIndex = 0; stringIndex < 6; stringIndex++) {
      for (let fret = 0; fret <= 24; fret++) {
        expect(getNoteAtFret(stringIndex, fret)).toBe(noteOnGuitar(stringIndex, fret));
      }
    }
  });
});

describe('CAGED walk on a longer neck', () => {
  it('pins the D major walk at 22 and 24 frets', () => {
    const short = buildCagedPositions(D, 21);
    expect(short.every(({ basePosition }) => basePosition < 19)).toBe(true);
    expect(buildCagedPositions(D, 22)).toEqual([...short, { shape: 'G', basePosition: 19 }]);
    expect(buildCagedPositions(D, 24)).toEqual([
      ...short,
      { shape: 'G', basePosition: 19 },
      { shape: 'E', basePosition: 22 },
    ]);
  });

  it('plays only D major chord tones in the new shapes, up to fret 24', () => {
    // G shape at 19: 22 21 19 19 20 22, E shape at 22: 22 22 23 24 24 22
    for (const { shape, basePosition } of buildCagedPositions(D, 24).slice(-2)) {
      const pattern = CAGED_SHAPES_BY_QUALITY.major[shape].pattern;
      pattern.forEach((patternFret, stringIndex) => {
        if (patternFret === -1) return;
        const [fret] = expandShapeFrets([patternFret], basePosition);
        expect(fret).toBeLessThanOrEqual(24);
        expect(D_MAJOR_TRIAD).toContain(noteOnGuitar(stringIndex, fret));
      });
    }
  });

  it('keeps the 21-fret walk as the start of every longer walk, so a position index keeps its shape', () => {
    for (const quality of ['major', 'minor'] as ChordQuality[]) {
      for (let root = 0; root < 12; root++) {
        const short = buildCagedPositions(root, 21);
        for (const count of FRET_COUNTS) {
          expect(
            buildCagedPositions(root, count).slice(0, short.length),
            `${quality} ${root}`
          ).toEqual(short);
        }
      }
    }
  });
});

describe('3NPS walk on a longer neck', () => {
  const LOW_E_PAIR = { kind: 'pair', lowString: 5 } as const;
  const summary = (count: 21 | 22 | 24) =>
    buildThreeNps(0, LOW_E_PAIR, count).map(({ degree, startFret }) => [degree, startFret]);

  it('pins the C major walk on the low E pair at 22 and 24 frets', () => {
    expect(summary(22)).toEqual([...summary(21), [6, 19]]);
    expect(summary(24)).toEqual([...summary(21), [6, 19], [0, 20]]);
  });

  it('plays only C major scale notes in the new patterns', () => {
    const added = buildThreeNps(0, LOW_E_PAIR, 24).slice(-2);
    for (const { notes } of added) {
      for (const { stringIndex, fret } of notes) {
        expect(fret).toBeLessThanOrEqual(24);
        expect(C_MAJOR_SCALE).toContain(noteOnGuitar(stringIndex, fret));
      }
    }
  });
});

describe('arpeggio and scale walks on a longer neck', () => {
  it('adds the C major arpeggio in the E shape at fret 20 from 22 frets up', () => {
    const shapes = (count: 21 | 22 | 24) =>
      buildArpeggios(0, 'major', count).map(({ shape, basePosition }) => [shape, basePosition]);
    expect(shapes(22)).toEqual([...shapes(21), ['E', 20]]);
    expect(shapes(24)).toEqual(shapes(22));
    const top = buildArpeggios(0, 'major', 24).at(-1)!;
    for (const { stringIndex, fretNumber } of top.notes) {
      expect([0, 4, 7]).toContain(noteOnGuitar(stringIndex, fretNumber));
    }
  });

  it('adds A minor pentatonic CAGED boxes at 18 and 20 on a 24-fret neck', () => {
    const scale = scaleById('minor-pentatonic')!;
    const boxes = (count: 21 | 22 | 24) =>
      buildPositions(9, scale, 'caged', count).map(({ id, startFret }) => [id, startFret]);
    expect(boxes(24)).toEqual([...boxes(21), ['D', 18], ['C', 20]]);
    const added = buildPositions(9, scale, 'caged', 24).slice(-2);
    for (const { notes } of added) {
      for (const { stringIndex, fret } of notes) {
        expect(fret).toBeLessThanOrEqual(24);
        expect([9, 0, 2, 4, 7]).toContain(noteOnGuitar(stringIndex, fret));
      }
    }
  });
});
