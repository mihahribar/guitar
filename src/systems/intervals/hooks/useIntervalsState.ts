import { useEffect, useMemo, useReducer } from 'react';
import type { FretCount } from '@/shared/constants/fretboard';
import { useFretCount } from '@/shared/hooks/fretCount';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import {
  parseEnum,
  parseFlag,
  parseFret,
  parseInteger,
  parseList,
  parseRoot,
  withoutDefaults,
} from '@/shared/utils/urlParams';
import { FRETBOARD_CONSTANTS, getNoteAtFret } from '@/shared/utils/musicTheory';
import { INTERVAL_NUMBER_IDS, type IntervalQuality } from '../constants/intervals';
import { moveToString, nearestFretOfPitchClass } from '../utils/intervals';

export interface IntervalsState {
  /** The root's string, 0 = high e to 5 = low E */
  rootString: number;
  rootFret: number;
  /** Selected interval numbers, 2 to 8, in chip order, never empty */
  numbers: number[];
  quality: IntervalQuality;
  showAllNotes: boolean;
  /** Frets on the player's neck; from the settings, never from a link */
  fretCount: FretCount;
}

/** A major 3rd above C on the A string */
export const INITIAL_INTERVALS_STATE: IntervalsState = {
  rootString: 4,
  rootFret: 3,
  numbers: [3],
  quality: 'major',
  showAllNotes: false,
  fretCount: FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT,
};

type Action =
  | { type: 'SET_ROOT_SPOT'; payload: { stringIndex: number; fret: number } }
  | { type: 'SET_ROOT_PC'; payload: number }
  | { type: 'SHIFT_ROOT'; payload: 1 | -1 }
  | { type: 'MOVE_STRING'; payload: 1 | -1 }
  | { type: 'SET_ROOT_STRING'; payload: number }
  | { type: 'TOGGLE_NUMBER'; payload: number }
  | { type: 'SOLO_NUMBER'; payload: number }
  | { type: 'TOGGLE_ALL_NUMBERS' }
  | { type: 'SET_QUALITY'; payload: IntervalQuality }
  | { type: 'TOGGLE_QUALITY' }
  | { type: 'TOGGLE_ALL_NOTES' }
  | { type: 'SET_FRET_COUNT'; payload: FretCount };

const QUALITIES: readonly IntervalQuality[] = ['major', 'minor'];

export function intervalsReducer(state: IntervalsState, action: Action): IntervalsState {
  const root = { stringIndex: state.rootString, fret: state.rootFret };
  switch (action.type) {
    case 'SET_ROOT_SPOT':
      return { ...state, rootString: action.payload.stringIndex, rootFret: action.payload.fret };
    case 'SET_ROOT_PC':
      return {
        ...state,
        rootFret: nearestFretOfPitchClass(
          state.rootString,
          action.payload,
          state.rootFret,
          state.fretCount
        ),
      };
    case 'SHIFT_ROOT': {
      // Slide along the string; past either end, wrap an octave so the arrows never stop
      const fret = state.rootFret + action.payload;
      const wrapped = fret < 0 ? fret + 12 : fret > state.fretCount ? fret - 12 : fret;
      return { ...state, rootFret: wrapped };
    }
    case 'MOVE_STRING': {
      // +1 is up toward the high e, which is the lower index
      const stringIndex = state.rootString - action.payload;
      if (stringIndex < 0 || stringIndex > 5) return state;
      const spot = moveToString(root, stringIndex, state.fretCount);
      return { ...state, rootString: spot.stringIndex, rootFret: spot.fret };
    }
    case 'SET_ROOT_STRING': {
      const spot = moveToString(root, action.payload, state.fretCount);
      return { ...state, rootString: spot.stringIndex, rootFret: spot.fret };
    }
    case 'TOGGLE_NUMBER': {
      const { numbers } = state;
      if (numbers.includes(action.payload)) {
        // At least one interval stays selected
        if (numbers.length === 1) return state;
        return { ...state, numbers: numbers.filter((n) => n !== action.payload) };
      }
      return {
        ...state,
        numbers: INTERVAL_NUMBER_IDS.filter((n) => n === action.payload || numbers.includes(n)),
      };
    }
    case 'SOLO_NUMBER':
      return { ...state, numbers: [action.payload] };
    case 'TOGGLE_ALL_NUMBERS':
      // Every number, or back to the lowest selected one when every number is on
      return {
        ...state,
        numbers:
          state.numbers.length === INTERVAL_NUMBER_IDS.length
            ? [state.numbers[0]]
            : [...INTERVAL_NUMBER_IDS],
      };
    case 'SET_QUALITY':
      return { ...state, quality: action.payload };
    case 'TOGGLE_QUALITY':
      return { ...state, quality: state.quality === 'major' ? 'minor' : 'major' };
    case 'TOGGLE_ALL_NOTES':
      return { ...state, showAllNotes: !state.showAllNotes };
    case 'SET_FRET_COUNT':
      if (action.payload === state.fretCount) return state;
      // A root past the shorter neck's last fret drops an octave, to the same note
      return {
        ...state,
        fretCount: action.payload,
        rootFret: state.rootFret > action.payload ? state.rootFret - 12 : state.rootFret,
      };
    default:
      return state;
  }
}

function encodeAll(state: IntervalsState): URLSearchParams {
  return new URLSearchParams({
    // Strings numbered as players count them: 1 is the high e
    str: String(state.rootString + 1),
    at: String(state.rootFret),
    ints: state.numbers.join(','),
    q: state.quality,
    notes: state.showAllNotes ? '1' : '0',
  });
}

/** Settings for a link to this page, leaving out the defaults */
export function encodeIntervals(state: IntervalsState): URLSearchParams {
  return withoutDefaults(encodeAll(state), encodeAll(INITIAL_INTERVALS_STATE));
}

/**
 * State from a link; anything missing or unrecognised keeps its default, and a
 * string or fret out of range is clamped. A `key` without `at` puts that note on
 * the root string nearest the default fret. A fret past the player's neck is
 * clamped to its last fret.
 */
export function decodeIntervals(
  params: URLSearchParams,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): IntervalsState {
  const initial = INITIAL_INTERVALS_STATE;
  const str = parseInteger(params.get('str'), 1, 6);
  const rootString = str === undefined ? initial.rootString : str - 1;
  const at = parseFret(params.get('at'), fretCount);
  const key = parseRoot(params.get('key'));
  const rootFret =
    at ??
    (key === undefined
      ? initial.rootFret
      : nearestFretOfPitchClass(rootString, key, initial.rootFret, fretCount));
  const numbers = parseList(params.get('ints'), (id) =>
    INTERVAL_NUMBER_IDS.find((n) => String(n) === id)
  );
  return {
    rootString,
    rootFret,
    numbers: numbers?.sort((a, b) => a - b) ?? initial.numbers,
    quality: parseEnum(params.get('q'), QUALITIES) ?? initial.quality,
    showAllNotes: parseFlag(params.get('notes')) ?? initial.showAllNotes,
    fretCount,
  };
}

/** State for the intervals page, kept in the URL so a setup can be shared */
export function useIntervalsState() {
  const { fretCount } = useFretCount();
  const [state, dispatch] = useReducer(intervalsReducer, window.location.search, (search) =>
    decodeIntervals(new URLSearchParams(search), fretCount)
  );
  useEffect(() => dispatch({ type: 'SET_FRET_COUNT', payload: fretCount }), [fretCount]);
  useUrlSync(useMemo(() => encodeIntervals(state), [state]));

  const actions = useMemo(
    () => ({
      setRootSpot: (stringIndex: number, fret: number) =>
        dispatch({ type: 'SET_ROOT_SPOT', payload: { stringIndex, fret } }),
      setRootPc: (pc: number) => dispatch({ type: 'SET_ROOT_PC', payload: pc }),
      nextRoot: () => dispatch({ type: 'SHIFT_ROOT', payload: 1 }),
      previousRoot: () => dispatch({ type: 'SHIFT_ROOT', payload: -1 }),
      stringUp: () => dispatch({ type: 'MOVE_STRING', payload: 1 }),
      stringDown: () => dispatch({ type: 'MOVE_STRING', payload: -1 }),
      setRootString: (s: number) => dispatch({ type: 'SET_ROOT_STRING', payload: s }),
      toggleNumber: (n: number) => dispatch({ type: 'TOGGLE_NUMBER', payload: n }),
      soloNumber: (n: number) => dispatch({ type: 'SOLO_NUMBER', payload: n }),
      toggleAllNumbers: () => dispatch({ type: 'TOGGLE_ALL_NUMBERS' }),
      setQuality: (q: IntervalQuality) => dispatch({ type: 'SET_QUALITY', payload: q }),
      toggleQuality: () => dispatch({ type: 'TOGGLE_QUALITY' }),
      toggleAllNotes: () => dispatch({ type: 'TOGGLE_ALL_NOTES' }),
    }),
    []
  );

  return { state, actions };
}

/** Pitch class of the root */
export function rootPcOf(state: IntervalsState): number {
  return getNoteAtFret(state.rootString, state.rootFret);
}
