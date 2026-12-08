import {
  FRETBOARD_CONSTANTS,
  STANDARD_TUNING,
  absoluteOpenPitches,
} from '@/shared/utils/musicTheory';
import { CAGED_TO_PENTATONIC_BOX, PENTATONIC_BOX_PATTERNS } from '../constants';
import type { CAGEDPosition, ChordQuality } from '../types';

// Re-exported for existing CAGED consumers; the implementation lives in shared.
export { absoluteOpenPitches };

interface FretPosition {
  stringIndex: number;
  fretNumber: number;
}

/**
 * Remove unison duplicates — the same absolute pitch reachable on two different
 * strings — keeping only the lowest-fret occurrence of each pitch.
 *
 * Adjacent strings are 4–5 semitones apart, so a unison always surfaces as a
 * higher fret on the thicker string and a lower fret on the next thinner string
 * (e.g. G string fret 13 == B string fret 9). Keeping the lowest fret keeps the
 * playing position tight and drops the redundant edge note.
 *
 * @param positions - Candidate fret positions to de-duplicate
 * @param tuning - Open-string pitch classes used to compute absolute pitch
 * @returns Positions with unison duplicates removed (lowest fret kept)
 */
export function dedupeUnisonsByLowestFret(
  positions: readonly FretPosition[],
  tuning: readonly number[] = STANDARD_TUNING
): FretPosition[] {
  const openAbs = absoluteOpenPitches(tuning);
  const lowestByPitch = new Map<number, FretPosition>();

  for (const pos of positions) {
    const pitch = openAbs[pos.stringIndex] + pos.fretNumber;
    const existing = lowestByPitch.get(pitch);
    if (!existing || pos.fretNumber < existing.fretNumber) {
      lowestByPitch.set(pitch, pos);
    }
  }

  return [...lowestByPitch.values()];
}

/**
 * Fret window a shape's scale overlay is collected from: one fret either side of
 * the shape, kept on the neck. A shape reaching the last fret (C# has the G shape
 * at fret 18, spanning 18-21) must not ask for a fret past it.
 *
 * @param shapeFrets - Absolute frets the shape plays (non-empty)
 */
export function scaleWindow(shapeFrets: readonly number[]): { minFret: number; maxFret: number } {
  return {
    minFret: Math.max(0, Math.min(...shapeFrets) - 1),
    maxFret: Math.min(FRETBOARD_CONSTANTS.MAX_FRET, Math.max(...shapeFrets) + 1),
  };
}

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
