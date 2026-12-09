import { useCallback, useMemo } from 'react';
import { centerFret, fretKey, fretSpan } from '@/shared/utils/fretPositions';
import type { ArpeggiosState } from '../types';
import {
  buildPositionMap,
  buildSequence,
  createShapeStyle,
  visiblePositions,
} from '../utils/arpeggios';

/**
 * Derived arpeggio data and fretboard callbacks for the current state.
 */
export function useArpeggiosLogic(state: ArpeggiosState) {
  const { root, quality, shapes, anchorFret, wholeNeck } = state;

  const sequence = useMemo(() => buildSequence(root, quality), [root, quality]);

  const positions = useMemo(
    () => visiblePositions(sequence, shapes, anchorFret, wholeNeck),
    [sequence, shapes, anchorFret, wholeNeck]
  );

  const dotMap = useMemo(() => buildPositionMap(positions), [positions]);

  const shouldShowDot = useCallback(
    (stringIndex: number, fret: number) => dotMap.has(fretKey(stringIndex, fret)),
    [dotMap]
  );

  const getDotStyle = useCallback(
    (stringIndex: number, fret: number) =>
      createShapeStyle(dotMap.get(fretKey(stringIndex, fret))?.shapes ?? []),
    [dotMap]
  );

  const getDotLabel = useCallback(
    (stringIndex: number, fret: number) => dotMap.get(fretKey(stringIndex, fret))?.toneLabel,
    [dotMap]
  );

  const isKeyNote = useCallback(
    (stringIndex: number, fret: number) => getDotLabel(stringIndex, fret) === 'R',
    [getDotLabel]
  );

  const fretRange = useMemo(
    () => fretSpan(positions.flatMap((position) => position.notes.map((note) => note.fretNumber))),
    [positions]
  );

  const scrollToFret = wholeNeck ? undefined : centerFret(fretRange);

  return {
    fretRange,
    shouldShowDot,
    getDotStyle,
    getDotLabel,
    isKeyNote,
    scrollToFret,
  };
}
