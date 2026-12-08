import { useCallback, useMemo } from 'react';
import type { ArpeggiosState } from '../types';
import {
  arpeggioPositionKey,
  buildPositionMap,
  buildSequence,
  createShapeStyle,
  positionsFretRange,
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
    (stringIndex: number, fret: number) => dotMap.has(arpeggioPositionKey(stringIndex, fret)),
    [dotMap]
  );

  const getDotStyle = useCallback(
    (stringIndex: number, fret: number) =>
      createShapeStyle(dotMap.get(arpeggioPositionKey(stringIndex, fret))?.shapes ?? []),
    [dotMap]
  );

  const getDotLabel = useCallback(
    (stringIndex: number, fret: number) =>
      dotMap.get(arpeggioPositionKey(stringIndex, fret))?.toneLabel,
    [dotMap]
  );

  const isKeyNote = useCallback(
    (stringIndex: number, fret: number) => getDotLabel(stringIndex, fret) === 'R',
    [getDotLabel]
  );

  const fretRange = useMemo(() => positionsFretRange(positions), [positions]);

  const scrollToFret = useMemo(() => {
    if (wholeNeck || !fretRange) return undefined;
    return (fretRange[0] + fretRange[1]) / 2;
  }, [wholeNeck, fretRange]);

  return {
    positions,
    fretRange,
    shouldShowDot,
    getDotStyle,
    getDotLabel,
    isKeyNote,
    scrollToFret,
  };
}
