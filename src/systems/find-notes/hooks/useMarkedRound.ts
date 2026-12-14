import { useCallback, useMemo, useState } from 'react';
import type { FretNumber, StringIndex } from '@/shared/types/core';
import { fretKey } from '@/shared/utils/fretPositions';
import { grade, toggleMark, type Goal } from '../utils/findNotes';
import { marksNeck } from '../utils/gameNeck';
import { useSeconds } from './useSeconds';

/**
 * A round the player marks freely and grades on Done: taps toggle marks, the
 * clock runs from the first mark until Done, and nothing shows right or wrong
 * before then. Call `reset` to start the next round.
 */
export function useMarkedRound(goals: readonly Goal[]) {
  const [marks, setMarks] = useState<ReadonlySet<string>>(() => new Set());
  const [checked, setChecked] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);

  const result = useMemo(() => (checked ? grade(goals, marks) : null), [checked, goals, marks]);
  const neck = useMemo(() => marksNeck(marks, result), [marks, result]);

  const elapsed = useSeconds(startedAt, startedAt !== null && !checked);
  const seconds =
    checkedAt !== null && startedAt !== null ? Math.floor((checkedAt - startedAt) / 1000) : elapsed;

  const selectFret = useCallback(
    (stringIndex: StringIndex, fret: FretNumber) => {
      if (checked) return;
      if (startedAt === null) setStartedAt(Date.now());
      setMarks((current) => toggleMark(current, fretKey(stringIndex, fret)));
    },
    [checked, startedAt]
  );

  const check = useCallback(() => {
    setChecked(true);
    setCheckedAt(Date.now());
  }, []);

  /** Start the clock now, for a round that starts on a pick rather than the first mark */
  const begin = useCallback(() => setStartedAt(Date.now()), []);

  const reset = useCallback(() => {
    setMarks(new Set());
    setChecked(false);
    setStartedAt(null);
    setCheckedAt(null);
  }, []);

  /** True once the clock has started, by `begin` or the first mark */
  const started = startedAt !== null;

  return { marks, result, neck, seconds, started, selectFret, check, reset, begin };
}
