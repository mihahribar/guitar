import { useMemo } from 'react';
import type { CAGEDPosition } from '../types';
import { buildCagedPositions } from '@/shared/utils/cagedPositions';

/** How many playable positions the walk holds for a root */
export function cagedSequenceLength(root: number): number {
  return buildCagedPositions(root).length;
}

export function useCAGEDSequence(root: number): CAGEDPosition[] {
  return useMemo(() => buildCagedPositions(root), [root]);
}
