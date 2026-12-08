import { describe, it, expect } from 'vitest';
import { FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import { SEVENTH_QUALITIES, SEVENTH_QUALITY_ORDER } from '@/shared/constants/seventhQualities';
import { FRETBOARD_CONSTANTS } from '@/shared/constants/fretboard';
import { buildCagedPositions } from '@/shared/utils/cagedPositions';
import { absoluteOpenPitches, getNoteAtFret } from '@/shared/utils/musicTheory';
import type { ArpeggioPosition } from '../types';
import {
  buildArpeggio,
  buildPositionMap,
  buildSequence,
  createShapeStyle,
  rotateShape,
  shapeWindow,
  sortShapes,
  visiblePositions,
} from './arpeggios';

const OPEN_PITCHES = absoluteOpenPitches();
const ROOTS = Array.from({ length: 12 }, (_, root) => root);

/** Frets per string, low E (index 5) first, each string sorted */
function fretsByString(position: ArpeggioPosition): number[][] {
  return [5, 4, 3, 2, 1, 0].map((s) =>
    position.notes
      .filter((note) => note.stringIndex === s)
      .map((note) => note.fretNumber)
      .sort((a, b) => a - b)
  );
}

describe('buildArpeggio', () => {
  it('builds C maj7 from the E shape at fret 8', () => {
    // Low E to high E: B C | E G | B C | E | G | B C
    expect(fretsByString(buildArpeggio(0, 'maj7', 'E', 8))).toEqual([
      [7, 8],
      [7, 10],
      [9, 10],
      [9],
      [8],
      [7, 8],
    ]);
  });

  it('labels the C maj7 E shape by chord tone', () => {
    const labels = buildArpeggio(0, 'maj7', 'E', 8).notes.map(
      (n) => `${n.stringIndex}-${n.fretNumber}:${n.toneLabel}`
    );
    expect(labels).toContain('5-8:R');
    expect(labels).toContain('5-7:7');
    expect(labels).toContain('4-7:3');
    expect(labels).toContain('4-10:5');
  });

  for (const root of ROOTS) {
    for (const quality of SEVENTH_QUALITY_ORDER) {
      it(`holds a clean arpeggio in every shape of root ${root} ${quality}`, () => {
        const chord = SEVENTH_QUALITIES[quality];
        for (const { shape, basePosition } of buildCagedPositions(root)) {
          const { minFret, maxFret } = shapeWindow(shape, basePosition);
          const { notes } = buildArpeggio(root, quality, shape, basePosition);
          const pitches = notes.map((n) => OPEN_PITCHES[n.stringIndex] + n.fretNumber);

          for (const note of notes) {
            const interval = (getNoteAtFret(note.stringIndex, note.fretNumber) - root + 12) % 12;
            expect(chord.intervals).toContain(interval);
            expect(note.toneLabel).toBe(chord.toneLabels[chord.intervals.indexOf(interval)]);
            expect(note.fretNumber).toBeGreaterThanOrEqual(minFret);
            expect(note.fretNumber).toBeLessThanOrEqual(maxFret);
            expect(note.fretNumber).toBeGreaterThanOrEqual(0);
            expect(note.fretNumber).toBeLessThanOrEqual(FRETBOARD_CONSTANTS.MAX_FRET);
          }
          expect(new Set(pitches).size).toBe(pitches.length);
          expect(new Set(notes.map((n) => n.toneLabel))).toEqual(new Set(chord.toneLabels));
        }
      });
    }
  }

  it('keeps one box per letter across every type', () => {
    for (const root of ROOTS) {
      for (const { shape, basePosition } of buildCagedPositions(root)) {
        const window = shapeWindow(shape, basePosition);
        for (const quality of SEVENTH_QUALITY_ORDER) {
          for (const note of buildArpeggio(root, quality, shape, basePosition).notes) {
            expect(note.fretNumber).toBeGreaterThanOrEqual(window.minFret);
            expect(note.fretNumber).toBeLessThanOrEqual(window.maxFret);
          }
        }
      }
    }
  });
});

describe('buildSequence', () => {
  it('walks the shapes up the neck in C A G E D order', () => {
    const shapes = buildSequence(0, 'maj7').map((p) => p.shape);
    expect(shapes.slice(0, 6)).toEqual(['C', 'A', 'G', 'E', 'D', 'C']);
  });
});

describe('shape helpers', () => {
  it('rotates along C A G E D and wraps', () => {
    expect(rotateShape('E', 1)).toBe('D');
    expect(rotateShape('D', 1)).toBe('C');
    expect(rotateShape('C', -1)).toBe('D');
  });

  it('sorts shapes in C A G E D order without duplicates', () => {
    expect(sortShapes(['D', 'C', 'E', 'C'])).toEqual(['C', 'E', 'D']);
    expect(sortShapes([...FULL_CAGED_SEQUENCE].reverse())).toEqual([...FULL_CAGED_SEQUENCE]);
  });
});

describe('visiblePositions', () => {
  const sequence = buildSequence(0, 'maj7');

  it('shows the position of each shape nearest the anchor', () => {
    const visible = visiblePositions(sequence, ['E', 'D'], 8, false);
    expect(visible.map((p) => [p.shape, p.basePosition])).toEqual([
      ['E', 8],
      ['D', 10],
    ]);
  });

  it('shows every occurrence on the whole neck', () => {
    const visible = visiblePositions(sequence, ['C'], 8, true);
    expect(visible.map((p) => p.basePosition)).toEqual([0, 12]);
  });

  it('splits the colour of a note shared by two shapes', () => {
    const map = buildPositionMap(visiblePositions(sequence, ['E', 'D'], 8, false));
    const shared = [...map.values()].find((dot) => dot.shapes.length === 2);
    expect(shared?.shapes).toEqual(['E', 'D']);
    expect(createShapeStyle(shared!.shapes)).toHaveProperty('background');
  });
});
