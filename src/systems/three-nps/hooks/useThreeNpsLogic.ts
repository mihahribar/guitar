import { useCallback, useMemo } from 'react';
import { centerFret, coverageMap, fretKey, fretSpan } from '@/shared/utils/fretPositions';
import { getNoteAtFret } from '@/shared/utils/musicTheory';
import { MAJOR_SCALE_STEPS } from '../constants';
import type { ThreeNpsState } from '../types';
import { buildSequence, createModeStyle, visiblePatterns } from '../utils/threeNps';
import { getScope } from './useThreeNpsState';

/**
 * Derived 3NPS data and fretboard callbacks for the current state.
 */
export function useThreeNpsLogic(state: ThreeNpsState) {
  const { root, lowString, degrees, anchorFret, wholeNeck, allStrings } = state;

  const sequence = useMemo(
    () => buildSequence(root, getScope({ allStrings, lowString })),
    [root, allStrings, lowString]
  );

  const patterns = useMemo(
    () => visiblePatterns(sequence, degrees, anchorFret, wholeNeck),
    [sequence, degrees, anchorFret, wholeNeck]
  );

  const positionMap = useMemo(() => coverageMap(patterns, (pattern) => pattern.degree), [patterns]);

  const shouldShowDot = useCallback(
    (stringIndex: number, fret: number) => positionMap.has(fretKey(stringIndex, fret)),
    [positionMap]
  );

  const getDotStyle = useCallback(
    (stringIndex: number, fret: number) =>
      createModeStyle(positionMap.get(fretKey(stringIndex, fret)) ?? []),
    [positionMap]
  );

  /** One mode selected: mark its tonic (M). Several: no single tonic, mark the key root (R). */
  const soloDegree = degrees.length === 1 ? degrees[0] : undefined;

  const markedPitchClass =
    soloDegree === undefined ? root : (root + MAJOR_SCALE_STEPS[soloDegree]) % 12;

  const isKeyNote = useCallback(
    (stringIndex: number, fret: number) =>
      shouldShowDot(stringIndex, fret) && getNoteAtFret(stringIndex, fret) === markedPitchClass,
    [shouldShowDot, markedPitchClass]
  );

  const keyNoteIndicator = soloDegree === undefined ? 'R' : 'M';

  const fretRange = useMemo(
    () => fretSpan(patterns.flatMap((pattern) => pattern.notes.map((note) => note.fret))),
    [patterns]
  );

  const scrollToFret = wholeNeck ? undefined : centerFret(fretRange);

  return {
    soloDegree,
    fretRange,
    shouldShowDot,
    getDotStyle,
    isKeyNote,
    keyNoteIndicator,
    scrollToFret,
  };
}
