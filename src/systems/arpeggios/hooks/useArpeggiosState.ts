import { useMemo, useReducer } from 'react';
import { FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import { FRETBOARD_CONSTANTS } from '@/shared/constants/fretboard';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import type { ChordType } from '@/shared/types/core';
import {
  encodeRoot,
  parseEnum,
  parseFlag,
  parseInteger,
  parseList,
  parseRoot,
  withoutDefaults,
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
import { anchoredPositions, buildSequence, rotateShape, sortShapes } from '../utils/arpeggios';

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
  | { type: 'TOGGLE_SHOW_ALL_NOTES' };

/**
 * The selected position sitting closest to the anchor. It leads the group:
 * arrows walk it along the sequence and collapsing a multi-shape selection
 * keeps it.
 */
function leadPosition(state: ArpeggiosState, anchorFret = state.anchorFret) {
  const sequence = buildSequence(state.root, state.quality);
  let lead: ArpeggioPosition | undefined;
  for (const position of anchoredPositions(sequence, state.shapes, anchorFret)) {
    if (
      !lead ||
      Math.abs(position.basePosition - anchorFret) < Math.abs(lead.basePosition - anchorFret)
    ) {
      lead = position;
    }
  }
  return { sequence, lead };
}

/** Anchored at the lead position nearest `fret` */
function anchorNear(state: ArpeggiosState, fret: number): ArpeggiosState {
  return { ...state, anchorFret: leadPosition(state, fret).lead?.basePosition ?? 0 };
}

export function createInitialArpeggiosState(root = 0): ArpeggiosState {
  // C major in the E shape: the simplest arpeggio, in the box most books start from
  return anchorNear(
    {
      root,
      quality: 'major',
      shapes: ['E'],
      anchorFret: 0,
      wholeNeck: false,
      showAllNotes: false,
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
  const defaults = encodeAll(createInitialArpeggiosState(state.root));
  defaults.set('key', encodeRoot(createInitialArpeggiosState().root));
  return withoutDefaults(encodeAll(state), defaults);
}

/** State from a link; anything missing or unrecognised keeps its default */
export function decodeArpeggios(params: URLSearchParams): ArpeggiosState {
  const root = parseRoot(params.get('key')) ?? createInitialArpeggiosState().root;
  const defaults = createInitialArpeggiosState(root);
  const shapes = parseList(params.get('shapes'), (item) => {
    const index = SHAPE_NAMES.indexOf(item.toLowerCase());
    return index === -1 ? undefined : FULL_CAGED_SEQUENCE[index];
  });
  return anchorNear(
    {
      root,
      quality: parseEnum(params.get('type'), ARPEGGIO_TYPE_ORDER) ?? defaults.quality,
      shapes: shapes ? sortShapes(shapes) : defaults.shapes,
      anchorFret: 0,
      wholeNeck: parseFlag(params.get('neck')) ?? defaults.wholeNeck,
      showAllNotes: parseFlag(params.get('notes')) ?? defaults.showAllNotes,
    },
    // Never trusted as given: snaps to the nearest real position
    parseInteger(params.get('at'), 0, FRETBOARD_CONSTANTS.MAX_FRET) ?? defaults.anchorFret
  );
}

/**
 * Walk the whole selection one position up or down the neck: the lead moves
 * to its neighbour in the sequence and every other selected shape shifts by
 * the same number of letters, so the group keeps its spacing.
 */
function step(state: ArpeggiosState, delta: 1 | -1): ArpeggiosState {
  const { sequence, lead } = leadPosition(state);
  if (!lead) return state;
  const index = sequence.indexOf(lead);
  const target = sequence[(index + delta + sequence.length) % sequence.length];
  const shift = FULL_CAGED_SEQUENCE.indexOf(target.shape) - FULL_CAGED_SEQUENCE.indexOf(lead.shape);
  return {
    ...state,
    shapes: sortShapes(state.shapes.map((shape) => rotateShape(shape, shift))),
    anchorFret: target.basePosition,
  };
}

/** The type `delta` places along the current family's row, staying put at either end */
function stepQuality(state: ArpeggiosState, delta: 1 | -1): ArpeggiosState {
  const { types } = ARPEGGIO_FAMILIES[familyOf(state.quality)];
  const quality = types[types.indexOf(state.quality) + delta];
  return quality ? { ...state, quality } : state;
}

/** Re-anchor to the lead position after the selection changed */
function reanchor(state: ArpeggiosState): ArpeggiosState {
  const { lead } = leadPosition(state);
  return lead ? { ...state, anchorFret: lead.basePosition } : state;
}

export function arpeggiosReducer(state: ArpeggiosState, action: ArpeggiosAction): ArpeggiosState {
  switch (action.type) {
    case 'SET_ROOT': {
      // Keep the selected shapes, re-anchoring to their lowest position in the new key
      const next = { ...state, root: action.payload };
      return { ...next, anchorFret: leadPosition(next, 0).lead?.basePosition ?? 0 };
    }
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
      return step(state, 1);
    case 'PREVIOUS':
      return step(state, -1);
    case 'TOGGLE_SHAPE': {
      const shapes = state.shapes.includes(action.payload)
        ? state.shapes.filter((shape) => shape !== action.payload)
        : sortShapes([...state.shapes, action.payload]);
      // Always leave at least one shape on the fretboard
      return shapes.length > 0 ? { ...state, shapes } : state;
    }
    case 'SOLO_SHAPE':
      return reanchor({ ...state, shapes: [action.payload] });
    case 'TOGGLE_ALL_SHAPES': {
      if (state.shapes.length < FULL_CAGED_SEQUENCE.length) {
        return { ...state, shapes: [...FULL_CAGED_SEQUENCE] };
      }
      // Collapse back to the shape leading the group
      const { lead } = leadPosition(state);
      return lead ? { ...state, shapes: [lead.shape] } : state;
    }
    case 'TOGGLE_WHOLE_NECK':
      return { ...state, wholeNeck: !state.wholeNeck };
    case 'TOGGLE_SHOW_ALL_NOTES':
      return { ...state, showAllNotes: !state.showAllNotes };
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
  const [state, dispatch] = useReducer(arpeggiosReducer, window.location.search, (search) =>
    decodeArpeggios(new URLSearchParams(search))
  );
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
