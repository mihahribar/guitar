import { CAGED_SHAPES_BY_QUALITY } from '@/shared/constants/cagedShapes';
import { FRETBOARD_CONSTANTS, type FretCount } from '@/shared/constants/fretboard';
import { expandShapeFrets } from '@/shared/utils/cagedPositions';
import { fretKey } from '@/shared/utils/fretPositions';
import { dedupeUnisonsByLowestFret, scaleWindow } from '@/shared/utils/fretWindow';
import { STANDARD_TUNING } from '@/shared/utils/musicTheory';
import { CAGED_TO_PENTATONIC_BOX, PENTATONIC_BOX_PATTERNS } from '../constants';
import type { CAGEDPosition, ChordQuality } from '../types';

/** Inclusive fret range of one pentatonic box */
interface FretRange {
  start: number;
  end: number;
}

/**
 * Fret window of the pentatonic box belonging to each selected shape. The
 * overlay shows the union, so stacking shapes stacks their boxes too.
 *
 * @param entries - Selected entries of the CAGED walk
 * @param chordQuality - Picks the major or minor box patterns
 */
export function pentatonicBoxRanges(
  entries: readonly CAGEDPosition[],
  chordQuality: ChordQuality
): FretRange[] {
  return entries.flatMap(({ shape, basePosition }) => {
    const boxPattern = PENTATONIC_BOX_PATTERNS[chordQuality][CAGED_TO_PENTATONIC_BOX[shape]];
    if (!boxPattern) return [];
    return [
      {
        start: Math.max(0, basePosition + boxPattern.startFret),
        end: basePosition + boxPattern.endFret,
      },
    ];
  });
}

/**
 * Whether a fret falls inside any of the ranges. `null` stands for the full-neck
 * view, where every fret counts.
 */
export function isInRanges(fretNumber: number, ranges: readonly FretRange[] | null): boolean {
  if (!ranges) return true;
  return ranges.some(({ start, end }) => fretNumber >= start && fretNumber <= end);
}

/**
 * Fret keys of the scale notes the selected shapes' boxes show. Each box spans
 * its shape's frets plus one either side. A pitch that sits on two strings in
 * one box keeps only its lower fret (G string fret 4 and B string open are both
 * B), so the box stays tight.
 *
 * @param isScaleNote - Whether the note at a string and fret is in the scale
 * @param fretCount - Frets on the neck; a box never reaches past the last one
 */
export function scaleKeysInBoxes(
  entries: readonly CAGEDPosition[],
  chordQuality: ChordQuality,
  isScaleNote: (stringIndex: number, fretNumber: number) => boolean,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): Set<string> {
  const keys = new Set<string>();
  for (const { shape, basePosition } of entries) {
    const shapeFrets = expandShapeFrets(
      CAGED_SHAPES_BY_QUALITY[chordQuality][shape].pattern,
      basePosition
    );
    if (shapeFrets.length === 0) continue;

    const { minFret, maxFret } = scaleWindow(shapeFrets, fretCount);
    const candidates: { stringIndex: number; fretNumber: number }[] = [];
    for (let stringIndex = 0; stringIndex < STANDARD_TUNING.length; stringIndex++) {
      for (let fretNumber = minFret; fretNumber <= maxFret; fretNumber++) {
        if (isScaleNote(stringIndex, fretNumber)) candidates.push({ stringIndex, fretNumber });
      }
    }

    for (const { stringIndex, fretNumber } of dedupeUnisonsByLowestFret(candidates)) {
      keys.add(fretKey(stringIndex, fretNumber));
    }
  }
  return keys;
}
