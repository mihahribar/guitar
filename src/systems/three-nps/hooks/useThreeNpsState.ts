import { useMemo, useReducer } from 'react';
import { FRETBOARD_CONSTANTS } from '@/shared/constants/fretboard';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { anchoredSelection } from '@/shared/utils/anchoredSelection';
import type { StringIndex } from '@/shared/types/core';
import {
  encodeRoot,
  parseEnum,
  parseFlag,
  parseInteger,
  parseList,
  parseRoot,
  withoutDefaults,
} from '@/shared/utils/urlParams';
import { MODES, STRING_PAIRS } from '../constants';
import type { ModeDegree, NpsPattern, NpsScope, ThreeNpsState } from '../types';
import { ALL_DEGREES, anchoredPatterns, buildSequence } from '../utils/threeNps';

type ThreeNpsAction =
  | { type: 'SET_ROOT'; payload: number }
  | { type: 'NEXT' }
  | { type: 'PREVIOUS' }
  | { type: 'TOGGLE_MODE'; payload: ModeDegree }
  | { type: 'SOLO_MODE'; payload: ModeDegree }
  | { type: 'TOGGLE_ALL_MODES' }
  | { type: 'SET_STRING_PAIR'; payload: StringIndex }
  | { type: 'PAIR_UP' }
  | { type: 'PAIR_DOWN' }
  | { type: 'TOGGLE_WHOLE_NECK' }
  | { type: 'TOGGLE_ALL_STRINGS' }
  | { type: 'TOGGLE_SHOW_ALL_NOTES' };

/** Lowest pair uses the low E (5); highest pair uses the B string (1) */
const LOWEST_PAIR_STRING = 5;
const HIGHEST_PAIR_STRING = 1;

export function getScope(state: Pick<ThreeNpsState, 'allStrings' | 'lowString'>): NpsScope {
  return state.allStrings ? { kind: 'all' } : { kind: 'pair', lowString: state.lowString };
}

const selection = anchoredSelection<ThreeNpsState, ModeDegree, NpsPattern>({
  allIds: ALL_DEGREES,
  getIds: (state) => state.degrees,
  withIds: (state, degrees) => ({ ...state, degrees }),
  sequence: (state) => buildSequence(state.root, getScope(state)),
  visible: (sequence, state, anchorFret) => anchoredPatterns(sequence, state.degrees, anchorFret),
  idOf: (pattern) => pattern.degree,
  positionOf: (pattern) => pattern.startFret,
});
const { anchorNear, reanchor } = selection;

export function createInitialThreeNpsState(root = 0): ThreeNpsState {
  // Ionian at its lowest position on the neck
  return anchorNear(
    {
      root,
      lowString: 5 as StringIndex,
      degrees: [0],
      anchorFret: 0,
      wholeNeck: false,
      allStrings: false,
      showAllNotes: false,
    },
    0
  );
}

/** Mode names in a link: modes=ionian,lydian */
const MODE_NAMES = MODES.map((mode) => mode.name.toLowerCase());

/** String pairs in a link go by the low string as guitarists number them: pair=6 is 6-5 */
const PAIR_NUMBERS = STRING_PAIRS.map((pair) => pair.low + 1);

function encodeAll(state: ThreeNpsState): URLSearchParams {
  return new URLSearchParams({
    key: encodeRoot(state.root),
    modes: state.degrees.map((degree) => MODE_NAMES[degree]).join(','),
    pair: String(state.lowString + 1),
    strings: state.allStrings ? 'all' : 'pair',
    at: String(state.anchorFret),
    neck: state.wholeNeck ? '1' : '0',
    notes: state.showAllNotes ? '1' : '0',
  });
}

/** Settings for a link to this page, leaving out the defaults for the key */
export function encodeThreeNps(state: ThreeNpsState): URLSearchParams {
  const defaults = encodeAll(createInitialThreeNpsState(state.root));
  defaults.set('key', encodeRoot(createInitialThreeNpsState().root));
  return withoutDefaults(encodeAll(state), defaults);
}

/** State from a link; anything missing or unrecognised keeps its default */
export function decodeThreeNps(params: URLSearchParams): ThreeNpsState {
  const root = parseRoot(params.get('key')) ?? createInitialThreeNpsState().root;
  const defaults = createInitialThreeNpsState(root);
  const degrees = parseList(params.get('modes'), (item) => {
    const degree = MODE_NAMES.indexOf(item.toLowerCase());
    return degree === -1 ? undefined : (degree as ModeDegree);
  });
  const pair = parseEnum(params.get('pair'), PAIR_NUMBERS);
  const strings = parseEnum(params.get('strings'), ['all', 'pair'] as const);
  return anchorNear(
    {
      root,
      lowString: pair === undefined ? defaults.lowString : ((pair - 1) as StringIndex),
      degrees: degrees ? selection.sortIds(degrees) : defaults.degrees,
      anchorFret: 0,
      wholeNeck: parseFlag(params.get('neck')) ?? defaults.wholeNeck,
      allStrings: strings === undefined ? defaults.allStrings : strings === 'all',
      showAllNotes: parseFlag(params.get('notes')) ?? defaults.showAllNotes,
    },
    // Never trusted as given: snaps to the nearest real pattern
    parseInteger(params.get('at'), 0, FRETBOARD_CONSTANTS.MAX_FRET) ?? defaults.anchorFret
  );
}

export function threeNpsReducer(state: ThreeNpsState, action: ThreeNpsAction): ThreeNpsState {
  switch (action.type) {
    case 'SET_ROOT':
      return selection.setRoot(state, action.payload);
    case 'NEXT':
      return selection.step(state, 1);
    case 'PREVIOUS':
      return selection.step(state, -1);
    case 'TOGGLE_MODE':
      return selection.toggle(state, action.payload);
    case 'SOLO_MODE':
      return selection.solo(state, action.payload);
    case 'TOGGLE_ALL_MODES':
      return selection.toggleAll(state);
    case 'SET_STRING_PAIR':
      return reanchor({ ...state, lowString: action.payload });
    case 'PAIR_UP':
      return state.lowString <= HIGHEST_PAIR_STRING
        ? state
        : reanchor({ ...state, lowString: (state.lowString - 1) as StringIndex });
    case 'PAIR_DOWN':
      return state.lowString >= LOWEST_PAIR_STRING
        ? state
        : reanchor({ ...state, lowString: (state.lowString + 1) as StringIndex });
    case 'TOGGLE_WHOLE_NECK':
      return { ...state, wholeNeck: !state.wholeNeck };
    case 'TOGGLE_ALL_STRINGS':
      return reanchor({ ...state, allStrings: !state.allStrings });
    case 'TOGGLE_SHOW_ALL_NOTES':
      return { ...state, showAllNotes: !state.showAllNotes };
    default:
      return state;
  }
}

/**
 * State management for the 3NPS visualizer.
 *
 * Any number of modes can be shown at once. The selection is stored as mode
 * degrees plus an anchor fret rather than sequence indices, so switching string
 * pairs or scope keeps the same modes near the same spot on the neck.
 */
export function useThreeNpsState() {
  const [state, dispatch] = useReducer(threeNpsReducer, window.location.search, (search) =>
    decodeThreeNps(new URLSearchParams(search))
  );
  useUrlSync(useMemo(() => encodeThreeNps(state), [state]));

  const actions = useMemo(
    () => ({
      setRoot: (root: number) => dispatch({ type: 'SET_ROOT', payload: root }),
      next: () => dispatch({ type: 'NEXT' }),
      previous: () => dispatch({ type: 'PREVIOUS' }),
      toggleMode: (degree: ModeDegree) => dispatch({ type: 'TOGGLE_MODE', payload: degree }),
      soloMode: (degree: ModeDegree) => dispatch({ type: 'SOLO_MODE', payload: degree }),
      toggleAllModes: () => dispatch({ type: 'TOGGLE_ALL_MODES' }),
      setStringPair: (lowString: StringIndex) =>
        dispatch({ type: 'SET_STRING_PAIR', payload: lowString }),
      pairUp: () => dispatch({ type: 'PAIR_UP' }),
      pairDown: () => dispatch({ type: 'PAIR_DOWN' }),
      toggleWholeNeck: () => dispatch({ type: 'TOGGLE_WHOLE_NECK' }),
      toggleAllStrings: () => dispatch({ type: 'TOGGLE_ALL_STRINGS' }),
      toggleShowAllNotes: () => dispatch({ type: 'TOGGLE_SHOW_ALL_NOTES' }),
    }),
    []
  );

  return { state, actions };
}
