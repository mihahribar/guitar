import { useEffect, useMemo, useReducer } from 'react';
import { FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import { FRETBOARD_CONSTANTS, type FretCount } from '@/shared/constants/fretboard';
import { useFretCount } from '@/shared/hooks/fretCount';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { anchoredSelection } from '@/shared/utils/anchoredSelection';
import type { ChordType } from '@/shared/types/core';
import {
  encodeRoot,
  parseEnum,
  parseFlag,
  parseFret,
  parseList,
  parseRoot,
  withoutKeyDefaults,
} from '@/shared/utils/urlParams';
import {
  ARPEGGIO_FAMILIES,
  ARPEGGIO_TYPE_ORDER,
  familyOf,
  typeInFamily,
  type ArpeggioFamily,
  type ArpeggioType,
} from '../constants/types';
import type { ArpeggioPosition, ArpeggiosState } from '../types';
import { buildSequence } from '../utils/arpeggios';

type ArpeggiosAction =
  | { type: 'SET_ROOT'; payload: number }
  | { type: 'SET_QUALITY'; payload: ArpeggioType }
  | { type: 'SET_FAMILY'; payload: ArpeggioFamily }
  | { type: 'QUALITY_NEXT' }
  | { type: 'QUALITY_PREVIOUS' }
  | { type: 'NEXT' }
  | { type: 'PREVIOUS' }
  | { type: 'TOGGLE_SHAPE'; payload: ChordType }
  | { type: 'SOLO_SHAPE'; payload: ChordType }
  | { type: 'TOGGLE_ALL_SHAPES' }
  | { type: 'TOGGLE_WHOLE_NECK' }
  | { type: 'TOGGLE_SHOW_ALL_NOTES' }
  | { type: 'SET_FRET_COUNT'; payload: FretCount };

const selection = anchoredSelection<ArpeggiosState, ChordType, ArpeggioPosition>({
  allIds: FULL_CAGED_SEQUENCE,
  getIds: (state) => state.shapes,
  withIds: (state, shapes) => ({ ...state, shapes }),
  sequence: (state) => buildSequence(state.root, state.quality, state.fretCount),
  idOf: (position) => position.shape,
  positionOf: (position) => position.basePosition,
});
const { anchorNear } = selection;

export function createInitialArpeggiosState(
  root = 0,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): ArpeggiosState {
  // C major in the E shape: the simplest arpeggio, in the box most books start from
  return anchorNear(
    {
      root,
      quality: 'major',
      shapes: ['E'],
      anchorFret: 0,
      wholeNeck: false,
      showAllNotes: false,
      fretCount,
    },
    0
  );
}

/** Shapes in a link go by their lowercase letter: shapes=e,d */
const SHAPE_NAMES = FULL_CAGED_SEQUENCE.map((shape) => shape.toLowerCase());

function encodeAll(state: ArpeggiosState): URLSearchParams {
  return new URLSearchParams({
    key: encodeRoot(state.root),
    type: state.quality,
    shapes: state.shapes.map((shape) => shape.toLowerCase()).join(','),
    at: String(state.anchorFret),
    neck: state.wholeNeck ? '1' : '0',
    notes: state.showAllNotes ? '1' : '0',
  });
}

/** Settings for a link to this page, leaving out the defaults for the key */
export function encodeArpeggios(state: ArpeggiosState): URLSearchParams {
  return withoutKeyDefaults(state, encodeAll, createInitialArpeggiosState);
}

/** State from a link on the player's neck; anything missing or unrecognised keeps its default */
export function decodeArpeggios(
  params: URLSearchParams,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): ArpeggiosState {
  const root = parseRoot(params.get('key')) ?? createInitialArpeggiosState().root;
  const defaults = createInitialArpeggiosState(root, fretCount);
  const shapes = parseList(params.get('shapes'), (item) => {
    const index = SHAPE_NAMES.indexOf(item.toLowerCase());
    return index === -1 ? undefined : FULL_CAGED_SEQUENCE[index];
  });
  return anchorNear(
    {
      root,
      quality: parseEnum(params.get('type'), ARPEGGIO_TYPE_ORDER) ?? defaults.quality,
      shapes: shapes ? selection.sortIds(shapes) : defaults.shapes,
      anchorFret: 0,
      wholeNeck: parseFlag(params.get('neck')) ?? defaults.wholeNeck,
      showAllNotes: parseFlag(params.get('notes')) ?? defaults.showAllNotes,
      fretCount,
    },
    // Never trusted as given: snaps to the nearest real position
    parseFret(params.get('at'), fretCount) ?? defaults.anchorFret
  );
}

/** The type `delta` places along the current family's row, staying put at either end */
function stepQuality(state: ArpeggiosState, delta: 1 | -1): ArpeggiosState {
  const { types } = ARPEGGIO_FAMILIES[familyOf(state.quality)];
  const quality = types[types.indexOf(state.quality) + delta];
  return quality ? { ...state, quality } : state;
}

export function arpeggiosReducer(state: ArpeggiosState, action: ArpeggiosAction): ArpeggiosState {
  switch (action.type) {
    case 'SET_ROOT':
      return selection.setRoot(state, action.payload);
    case 'SET_QUALITY':
      // The box is the same for every type, so the anchor stays
      return { ...state, quality: action.payload };
    case 'SET_FAMILY':
      // The box stays put here too; only the type changes
      return { ...state, quality: typeInFamily(state.quality, action.payload) };
    case 'QUALITY_NEXT':
      return stepQuality(state, 1);
    case 'QUALITY_PREVIOUS':
      return stepQuality(state, -1);
    case 'NEXT':
      return selection.step(state, 1);
    case 'PREVIOUS':
      return selection.step(state, -1);
    case 'TOGGLE_SHAPE':
      return selection.toggle(state, action.payload);
    case 'SOLO_SHAPE':
      return selection.solo(state, action.payload);
    case 'TOGGLE_ALL_SHAPES':
      return selection.toggleAll(state);
    case 'TOGGLE_WHOLE_NECK':
      return { ...state, wholeNeck: !state.wholeNeck };
    case 'TOGGLE_SHOW_ALL_NOTES':
      return { ...state, showAllNotes: !state.showAllNotes };
    case 'SET_FRET_COUNT':
      return selection.setFretCount(state, action.payload);
    default:
      return state;
  }
}

/**
 * State management for the arpeggios page.
 *
 * Any number of CAGED shapes can be shown at once. The selection is stored as
 * shape letters plus an anchor fret, as on the 3NPS page, so changing the type
 * keeps the same shapes at the same spot on the neck.
 */
export function useArpeggiosState() {
  const { fretCount } = useFretCount();
  const [state, dispatch] = useReducer(arpeggiosReducer, window.location.search, (search) =>
    decodeArpeggios(new URLSearchParams(search), fretCount)
  );
  useEffect(() => dispatch({ type: 'SET_FRET_COUNT', payload: fretCount }), [fretCount]);
  useUrlSync(useMemo(() => encodeArpeggios(state), [state]));

  const actions = useMemo(
    () => ({
      setRoot: (root: number) => dispatch({ type: 'SET_ROOT', payload: root }),
      setQuality: (quality: ArpeggioType) => dispatch({ type: 'SET_QUALITY', payload: quality }),
      setFamily: (family: ArpeggioFamily) => dispatch({ type: 'SET_FAMILY', payload: family }),
      qualityNext: () => dispatch({ type: 'QUALITY_NEXT' }),
      qualityPrevious: () => dispatch({ type: 'QUALITY_PREVIOUS' }),
      next: () => dispatch({ type: 'NEXT' }),
      previous: () => dispatch({ type: 'PREVIOUS' }),
      toggleShape: (shape: ChordType) => dispatch({ type: 'TOGGLE_SHAPE', payload: shape }),
      soloShape: (shape: ChordType) => dispatch({ type: 'SOLO_SHAPE', payload: shape }),
      toggleAllShapes: () => dispatch({ type: 'TOGGLE_ALL_SHAPES' }),
      toggleWholeNeck: () => dispatch({ type: 'TOGGLE_WHOLE_NECK' }),
      toggleShowAllNotes: () => dispatch({ type: 'TOGGLE_SHOW_ALL_NOTES' }),
    }),
    []
  );

  return { state, actions };
}
