import type { KeyMode } from '@/shared/utils/keys';
import { useMemo, useReducer } from 'react';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import type { Degree, Family } from '../types';
import {
  decodeProgression,
  encodeProgression,
  progressionReducer,
} from '../utils/progressionState';

/**
 * State for the progressions page, read from the link once on mount and
 * written back to it on every change.
 */
export function useProgressionState() {
  const [state, dispatch] = useReducer(progressionReducer, window.location.search, (search) =>
    decodeProgression(new URLSearchParams(search))
  );
  useUrlSync(useMemo(() => encodeProgression(state), [state]));

  const actions = useMemo(
    () => ({
      setKey: (key: number) => dispatch({ type: 'SET_KEY', payload: key }),
      setMode: (mode: KeyMode) => dispatch({ type: 'SET_MODE', payload: mode }),
      setFamily: (family: Family) => dispatch({ type: 'SET_FAMILY', payload: family }),
      setStringSet: (set: string) => dispatch({ type: 'SET_STRING_SET', payload: set }),
      setsUp: () => dispatch({ type: 'SETS_UP' }),
      setsDown: () => dispatch({ type: 'SETS_DOWN' }),
      setProgression: (degrees: readonly Degree[]) =>
        dispatch({ type: 'SET_PROGRESSION', payload: degrees }),
      appendDegree: (degree: Degree) => dispatch({ type: 'APPEND_DEGREE', payload: degree }),
      removeAt: (index: number) => dispatch({ type: 'REMOVE_AT', payload: index }),
      moveChord: (from: number, to: number) =>
        dispatch({ type: 'MOVE_CHORD', payload: { from, to } }),
      clear: () => dispatch({ type: 'CLEAR' }),
      nextChord: () => dispatch({ type: 'NEXT_CHORD' }),
      previousChord: () => dispatch({ type: 'PREVIOUS_CHORD' }),
      goToChord: (index: number) => dispatch({ type: 'GO_TO_CHORD', payload: index }),
      firstNext: () => dispatch({ type: 'FIRST_NEXT' }),
      firstPrevious: () => dispatch({ type: 'FIRST_PREVIOUS' }),
      toggleAllNotes: () => dispatch({ type: 'TOGGLE_ALL_NOTES' }),
    }),
    []
  );

  return { state, actions };
}

export type ProgressionActions = ReturnType<typeof useProgressionState>['actions'];
