import { useMemo } from 'react';
import { centerFret, coverageMap, fretSpan } from '@/shared/utils/fretPositions';
import { buildNeckDots, type PatternNote } from '@/shared/utils/neckDots';
import { getNoteAtFret } from '@/shared/utils/musicTheory';
import type { ThreeNpsState } from '../types';
import { MODES } from '../constants';
import { buildSequence, modeRoot, visiblePatterns } from '../utils/threeNps';
import { getScope } from './useThreeNpsState';

/**
 * Derived 3NPS data and the neck to draw for the current state.
 */
export function useThreeNpsLogic(state: ThreeNpsState) {
  const { root, lowString, degrees, anchorFret, wholeNeck, allStrings, fretCount } = state;

  const sequence = useMemo(
    () => buildSequence(root, getScope({ allStrings, lowString }), fretCount),
    [root, allStrings, lowString, fretCount]
  );

  const patterns = useMemo(
    () => visiblePatterns(sequence, degrees, anchorFret, wholeNeck),
    [sequence, degrees, anchorFret, wholeNeck]
  );

  /** One mode selected: mark its tonic (M). Several: no single tonic, mark the key root (R). */
  const soloDegree = degrees.length === 1 ? degrees[0] : undefined;
  const markedPitchClass = soloDegree === undefined ? root : modeRoot(root, soloDegree);
  const keyMark = soloDegree === undefined ? 'R' : 'M';

  // Every pattern note in its modes' colours, the marked pitch as the key note
  const neck = useMemo(() => {
    const pattern = new Map<string, PatternNote>();
    for (const [key, ids] of coverageMap(patterns, (p) => p.degree)) {
      const [stringIndex, fret] = key.split('-').map(Number);
      pattern.set(key, {
        colors: ids.map((degree) => MODES[degree].color),
        key: getNoteAtFret(stringIndex, fret) === markedPitchClass ? keyMark : undefined,
      });
    }
    return buildNeckDots({ pattern });
  }, [patterns, markedPitchClass, keyMark]);

  const fretRange = useMemo(
    () => fretSpan(patterns.flatMap((pattern) => pattern.notes.map((note) => note.fret))),
    [patterns]
  );

  const scrollToFret = wholeNeck ? undefined : centerFret(fretRange);

  return {
    soloDegree,
    fretRange,
    neck,
    scrollToFret,
  };
}
