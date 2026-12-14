import { useMemo } from 'react';
import { FRETBOARD_CONSTANTS, type FretCount } from '@/shared/constants/fretboard';
import type { CAGEDPosition } from '../types';
import { buildCagedPositions } from '@/shared/utils/cagedPositions';

/** How many playable positions the walk holds for a root on a neck of `fretCount` frets */
export function cagedSequenceLength(
  root: number,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): number {
  return buildCagedPositions(root, fretCount).length;
}

export function useCAGEDSequence(
  root: number,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): CAGEDPosition[] {
  return useMemo(() => buildCagedPositions(root, fretCount), [root, fretCount]);
}
