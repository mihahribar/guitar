import type { FretCount } from '@/shared/constants/fretboard';
import { CAGED_SHAPES_BY_QUALITY } from '@/shared/constants/cagedShapes';
import { shapeFret } from '@/shared/utils/cagedPositions';
import { fretKey } from '@/shared/utils/fretPositions';
import { getNoteAtFret, STANDARD_TUNING } from '@/shared/utils/musicTheory';
import { positionsWhere, type NeckLayers, type PatternNote } from '@/shared/utils/neckDots';
import { BLUE_NOTE, SCALE_DEFINITIONS } from '../constants/scales';
import type { CAGEDPosition, ChordQuality, ScaleType } from '../types';
import { isInRanges, pentatonicBoxRanges, scaleKeysInBoxes } from './scaleOverlay';
import { getPentatonicIntervals, isScaleNote } from './scaleNotes';

/**
 * The notes of the given CAGED positions. A note several shapes share splits
 * between their colours, in the order the positions come, each shape once.
 * Every root is a key note, marked R.
 */
export function cagedPattern(
  root: number,
  chordQuality: ChordQuality,
  entries: readonly CAGEDPosition[]
): Map<string, PatternNote> {
  const shapeData = CAGED_SHAPES_BY_QUALITY[chordQuality];
  const shapesAt = new Map<string, string[]>();
  for (const { shape, basePosition } of entries) {
    for (let stringIndex = 0; stringIndex < STANDARD_TUNING.length; stringIndex++) {
      const fret = shapeFret(shapeData[shape].pattern[stringIndex], basePosition);
      // -1 is a muted string; 0 is an open string the shape plays
      if (fret < 0) continue;
      const key = fretKey(stringIndex, fret);
      const shapes = shapesAt.get(key) ?? [];
      if (!shapes.includes(shape)) shapesAt.set(key, [...shapes, shape]);
    }
  }
  const pattern = new Map<string, PatternNote>();
  for (const [key, shapes] of shapesAt) {
    const [stringIndex, fret] = key.split('-').map(Number);
    pattern.set(key, {
      colors: shapes.map((shape) => shapeData[shape].color),
      key: getNoteAtFret(stringIndex, fret) === root ? 'R' : undefined,
    });
  }
  return pattern;
}

interface CagedView {
  root: number;
  chordQuality: ChordQuality;
  /** The positions drawn */
  entries: readonly CAGEDPosition[];
  /** Every position is drawn, so the overlays cover the whole neck */
  showAllShapes: boolean;
  showPentatonic: boolean;
  showBlues: boolean;
  showScale: boolean;
  selectedScale: ScaleType;
  /** Frets on the player's neck; the overlays stop at the last one */
  fretCount: FretCount;
}

/**
 * What the CAGED page draws: the selected shapes, and the overlays that are on,
 * each boxed around the selected shapes unless every shape is drawn.
 */
export function cagedNeckLayers(view: CagedView): NeckLayers {
  const { root, chordQuality, entries, showAllShapes, fretCount } = view;
  // Null in the full-neck view, where the pentatonic covers every fret
  const boxes = showAllShapes ? null : pentatonicBoxRanges(entries, chordQuality);
  const inScale = (intervals: readonly number[]) => (stringIndex: number, fret: number) =>
    isScaleNote(stringIndex, fret, root, intervals);
  const inBox = (test: (stringIndex: number, fret: number) => boolean) =>
    positionsWhere(
      (stringIndex, fret) => test(stringIndex, fret) && isInRanges(fret, boxes),
      fretCount
    );

  const blueNote = BLUE_NOTE[chordQuality];
  const accent = new Map(
    [...inBox(inScale([blueNote.interval]))].map((key) => [
      key,
      { label: blueNote.label, name: 'Blue note' },
    ])
  );

  const isScaleNoteHere = inScale(SCALE_DEFINITIONS[view.selectedScale].intervals);
  return {
    pattern: cagedPattern(root, chordQuality, entries),
    overlay: view.showPentatonic ? inBox(inScale(getPentatonicIntervals(chordQuality))) : undefined,
    accent: view.showPentatonic && view.showBlues ? accent : undefined,
    scale: view.showScale
      ? showAllShapes
        ? positionsWhere(isScaleNoteHere, fretCount)
        : scaleKeysInBoxes(entries, chordQuality, isScaleNoteHere, fretCount)
      : undefined,
  };
}
