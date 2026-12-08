import type { CSSProperties } from 'react';
import type { ChordType, StringIndex } from '@/shared/types/core';
import { CAGED_SHAPE_DATA, FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import { SEVENTH_QUALITIES } from '@/shared/constants/sevenths';
import type { SeventhQuality } from '@/shared/types/sevenths';
import { buildCagedPositions, expandShapeFrets } from '@/shared/utils/cagedPositions';
import { dedupeUnisonsByLowestFret, scaleWindow } from '@/shared/utils/fretWindow';
import { STANDARD_TUNING, getNoteAtFret } from '@/shared/utils/musicTheory';
import { createSplitColorStyle } from '@/shared/utils/splitColor';
import { chordToneLabel } from '@/shared/utils/voicings';
import type { ArpeggioNote, ArpeggioPosition } from '../types';

const SHAPE_COUNT = FULL_CAGED_SEQUENCE.length;

/** Index of a shape in C A G E D order */
const shapeIndex = (shape: ChordType) => FULL_CAGED_SEQUENCE.indexOf(shape);

/**
 * Fret window of a CAGED shape: the major shape's frets with one fret either
 * side. Every arpeggio type uses this one box per letter, so changing the type
 * changes the tones and leaves the box still.
 */
export function shapeWindow(
  shape: ChordType,
  basePosition: number
): { minFret: number; maxFret: number } {
  return scaleWindow(expandShapeFrets(CAGED_SHAPE_DATA[shape].pattern, basePosition));
}

/**
 * Every chord tone of `quality` inside the shape's fret window. A pitch that
 * falls on two strings keeps only its lower fret.
 */
export function buildArpeggio(
  root: number,
  quality: SeventhQuality,
  shape: ChordType,
  basePosition: number
): ArpeggioPosition {
  const chord = SEVENTH_QUALITIES[quality];
  const { minFret, maxFret } = shapeWindow(shape, basePosition);
  const candidates: ArpeggioNote[] = [];

  for (let s = 0; s < STANDARD_TUNING.length; s++) {
    const stringIndex = s as StringIndex;
    for (let fretNumber = minFret; fretNumber <= maxFret; fretNumber++) {
      const toneLabel = chordToneLabel(chord, root, getNoteAtFret(stringIndex, fretNumber));
      if (toneLabel) candidates.push({ stringIndex, fretNumber, toneLabel });
    }
  }

  return { shape, basePosition, notes: dedupeUnisonsByLowestFret(candidates) };
}

/** Every arpeggio position up the neck, in the CAGED walk order */
export function buildSequence(root: number, quality: SeventhQuality): ArpeggioPosition[] {
  return buildCagedPositions(root).map(({ shape, basePosition }) =>
    buildArpeggio(root, quality, shape, basePosition)
  );
}

/** Move a shape `steps` along C A G E D, wrapping D back to C */
export function rotateShape(shape: ChordType, steps: number): ChordType {
  const index = (((shapeIndex(shape) + steps) % SHAPE_COUNT) + SHAPE_COUNT) % SHAPE_COUNT;
  return FULL_CAGED_SEQUENCE[index];
}

/** Selected shapes as a duplicate-free list in C A G E D order */
export function sortShapes(shapes: readonly ChordType[]): ChordType[] {
  return [...new Set(shapes)].sort((a, b) => shapeIndex(a) - shapeIndex(b));
}

/** The position of `shape` whose base fret is closest to `anchorFret` */
function findNearest(
  sequence: readonly ArpeggioPosition[],
  shape: ChordType,
  anchorFret: number
): ArpeggioPosition | undefined {
  let best: ArpeggioPosition | undefined;
  for (const position of sequence) {
    if (position.shape !== shape) continue;
    if (
      !best ||
      Math.abs(position.basePosition - anchorFret) < Math.abs(best.basePosition - anchorFret)
    ) {
      best = position;
    }
  }
  return best;
}

/** One position per selected shape, the one nearest `anchorFret`, ordered up the neck */
export function anchoredPositions(
  sequence: readonly ArpeggioPosition[],
  shapes: readonly ChordType[],
  anchorFret: number
): ArpeggioPosition[] {
  return shapes
    .map((shape) => findNearest(sequence, shape, anchorFret))
    .filter((position): position is ArpeggioPosition => position !== undefined)
    .sort((a, b) => a.basePosition - b.basePosition);
}

/**
 * The positions to draw: every occurrence of the selected shapes when
 * `wholeNeck` is on, otherwise the one of each shape nearest the anchor.
 */
export function visiblePositions(
  sequence: readonly ArpeggioPosition[],
  shapes: readonly ChordType[],
  anchorFret: number,
  wholeNeck: boolean
): ArpeggioPosition[] {
  const positions = wholeNeck
    ? sequence.filter((position) => shapes.includes(position.shape))
    : anchoredPositions(sequence, shapes, anchorFret);
  return positions.length > 0 ? positions : sequence.slice(0, 1);
}

/** Stable string-fret key for membership lookups */
export function arpeggioPositionKey(stringIndex: number, fretNumber: number): string {
  return `${stringIndex}-${fretNumber}`;
}

/** A drawn note: its chord tone and the shapes covering it, in C A G E D order */
interface ArpeggioDot {
  toneLabel: string;
  shapes: ChordType[];
}

/** Map each fretboard position to its chord tone and the shapes that cover it */
export function buildPositionMap(positions: readonly ArpeggioPosition[]): Map<string, ArpeggioDot> {
  const map = new Map<string, ArpeggioDot>();
  for (const { shape, notes } of positions) {
    for (const { stringIndex, fretNumber, toneLabel } of notes) {
      const key = arpeggioPositionKey(stringIndex, fretNumber);
      const dot = map.get(key);
      if (!dot) {
        map.set(key, { toneLabel, shapes: [shape] });
      } else if (!dot.shapes.includes(shape)) {
        dot.shapes = sortShapes([...dot.shapes, shape]);
      }
    }
  }
  return map;
}

/** Solid colour for one shape, hard-edged stripes for notes shared by several */
export function createShapeStyle(shapes: readonly ChordType[]): CSSProperties | undefined {
  return createSplitColorStyle(shapes.map((shape) => CAGED_SHAPE_DATA[shape].color));
}

/** Lowest and highest fret used by the given positions */
export function positionsFretRange(
  positions: readonly ArpeggioPosition[]
): [number, number] | undefined {
  const frets = positions.flatMap((position) => position.notes.map((n) => n.fretNumber));
  return frets.length > 0 ? [Math.min(...frets), Math.max(...frets)] : undefined;
}
