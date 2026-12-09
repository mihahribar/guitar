import { CAGED_TO_PENTATONIC_BOX, PENTATONIC_BOX_PATTERNS } from '../constants';
import type { CAGEDPosition, ChordQuality } from '../types';

/** Stable string-fret key for membership lookups. */
export function positionKey(stringIndex: number, fretNumber: number): string {
  return `${stringIndex}-${fretNumber}`;
}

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
