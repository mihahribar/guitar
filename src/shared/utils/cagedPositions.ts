import type { CAGEDPosition } from '@/shared/types/caged';
import type { ChordShape } from '@/shared/types/chordShape';
import type { ChordQuality, ChordType } from '@/shared/types/core';
import {
  CAGED_SHAPES_BY_QUALITY,
  CAGED_SHAPE_DATA,
  CHROMATIC_VALUES,
  FULL_CAGED_SEQUENCE,
} from '@/shared/constants/cagedShapes';
import { FRETBOARD_CONSTANTS, type FretCount } from '@/shared/constants/fretboard';

/** Fewer strings than this is a fragment of a chord, not a CAGED shape */
const MIN_CAGED_STRINGS = 4;

/**
 * Build the full CAGED walk for a chord across the entire fretboard.
 *
 * For each of the five CAGED shapes (C/A/G/E/D) we compute its natural base fret
 * for the selected root using chromatic distance, then add octave-up repetitions
 * (basePosition + 12, +24, ...) for as long as the shape still fits on a neck of
 * `fretCount` frets. The combined list is sorted by basePosition so the
 * sequence walks left-to-right up the neck.
 *
 * Position 0 is always the lowest-fret shape. For the five CAGED roots that is the
 * open form at fret 0 (open C for chord C, open G for chord G); any other root
 * starts one or two frets up (C# opens with the C shape at fret 1).
 *
 * Major and minor variants of each shape share the same maximum pattern offset, so
 * the major patterns are used to compute fret extents — the result is identical for
 * the minor variants.
 *
 * @param root - Pitch class of the chord root (0 = C … 11 = B)
 * @param fretCount - Frets on the neck; a longer neck can fit one more shape at the top
 */
export function buildCagedPositions(
  root: number,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): CAGEDPosition[] {
  const positions: CAGEDPosition[] = [];

  for (const shape of FULL_CAGED_SEQUENCE) {
    const shapeRoot = CHROMATIC_VALUES[shape];
    const naturalPosition = (root - shapeRoot + 12) % 12;
    const maxPatternFret = Math.max(...CAGED_SHAPE_DATA[shape].pattern.filter((f) => f !== -1));

    // Walk this shape up the neck in octave steps until it no longer fits.
    for (
      let basePosition = naturalPosition;
      basePosition + maxPatternFret <= fretCount;
      basePosition += FRETBOARD_CONSTANTS.CHROMATIC_OCTAVE
    ) {
      positions.push({ shape, basePosition });
    }
  }

  return positions.sort((a, b) => a.basePosition - b.basePosition);
}

/**
 * Expand a CAGED shape pattern into its absolute fret numbers.
 * Returns only the playable (non-muted) frets, with the same offset semantics
 * used throughout the visualizer (open string when basePosition === 0, otherwise
 * the barre falls on basePosition).
 */
export function expandShapeFrets(pattern: readonly number[], basePosition: number): number[] {
  return pattern.map((fret) => shapeFret(fret, basePosition)).filter((f) => f >= 0);
}

/**
 * The absolute fret of one string of a shape at `basePosition`, or -1 when the
 * string is muted. A 0 in the pattern is the open string at the nut and the
 * barre anywhere else.
 */
export function shapeFret(patternFret: number, basePosition: number): number {
  if (patternFret === -1) return -1;
  if (patternFret === 0) return basePosition;
  return patternFret + basePosition;
}

/**
 * The CAGED letter of a full chord shape, or `undefined` when the shape is not
 * one of the five. A shape counts when it sounds at least four strings and every
 * note it plays sits on that CAGED shape at one of its spots on the neck, so a
 * barre chord that leaves out a string still gets its letter.
 *
 * @param shape - Fret per string, index 0 = high E, `null` = muted
 * @param root - Pitch class of the chord root
 * @param quality - Major and minor have their own five shapes
 */
export function cagedShapeOf(
  shape: ChordShape,
  root: number,
  quality: ChordQuality
): ChordType | undefined {
  const sounding = shape.flatMap((fret, string) => (fret === null ? [] : [{ string, fret }]));
  if (sounding.length < MIN_CAGED_STRINGS) return undefined;
  const patterns = CAGED_SHAPES_BY_QUALITY[quality];
  return buildCagedPositions(root).find(({ shape: letter, basePosition }) =>
    sounding.every(
      ({ string, fret }) => shapeFret(patterns[letter].pattern[string], basePosition) === fret
    )
  )?.shape;
}
