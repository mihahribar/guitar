import { useMemo } from 'react';
import { CAGED_SHAPE_DATA } from '@/shared/constants/cagedShapes';
import { centerFret, fretSpan } from '@/shared/utils/fretPositions';
import { buildNeckDots, type PatternNote } from '@/shared/utils/neckDots';
import type { ArpeggiosState } from '../types';
import { buildPositionMap, buildSequence, visiblePositions } from '../utils/arpeggios';

/**
 * Derived arpeggio data and the neck to draw for the current state.
 */
export function useArpeggiosLogic(state: ArpeggiosState) {
  const { root, quality, shapes, anchorFret, wholeNeck, fretCount } = state;

  const sequence = useMemo(
    () => buildSequence(root, quality, fretCount),
    [root, quality, fretCount]
  );

  const positions = useMemo(
    () => visiblePositions(sequence, shapes, anchorFret, wholeNeck),
    [sequence, shapes, anchorFret, wholeNeck]
  );

  // Every arpeggio note in its shapes' colours, labelled with its chord tone
  const neck = useMemo(() => {
    const pattern = new Map<string, PatternNote>();
    for (const [key, dot] of buildPositionMap(positions)) {
      pattern.set(key, {
        colors: dot.shapes.map((shape) => CAGED_SHAPE_DATA[shape].color),
        label: dot.toneLabel,
        key: dot.toneLabel === 'R' ? 'R' : undefined,
      });
    }
    return buildNeckDots({ pattern });
  }, [positions]);

  const fretRange = useMemo(
    () => fretSpan(positions.flatMap((position) => position.notes.map((note) => note.fretNumber))),
    [positions]
  );

  const scrollToFret = wholeNeck ? undefined : centerFret(fretRange);

  return {
    fretRange,
    neck,
    scrollToFret,
  };
}
