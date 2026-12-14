import { useEffect, useMemo, useReducer } from 'react';
import { FRETBOARD_CONSTANTS, type FretCount } from '@/shared/constants/fretboard';
import { useFretCount } from '@/shared/hooks/fretCount';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import {
  encodeRoot,
  parseEnum,
  parseFlag,
  parseList,
  parseRoot,
  withoutDefaults,
} from '@/shared/utils/urlParams';
import { SCALE_DEFINITIONS } from '../constants/scales';
import type { ChordQuality, ScaleType } from '../types';
import { cagedSequenceLength } from './useCAGEDSequence';

interface CAGEDState {
  /** Pitch class of the chord root (0 = C … 11 = B) */
  root: number;
  chordQuality: ChordQuality;
  /** Indices into the CAGED sequence that are drawn at once; sorted, never empty */
  selectedPositions: number[];
  /** Selection to restore when "show all shapes" is switched back off */
  collapsedSelection: number[];
  showPentatonic: boolean;
  /** Add the blue note to the pentatonic overlay */
  showBlues: boolean;
  showAllNotes: boolean;
  showScale: boolean;
  selectedScale: ScaleType;
  /** Frets on the player's neck; from the settings, never from a link */
  fretCount: FretCount;
}

type CAGEDAction =
  | { type: 'SET_ROOT'; payload: number }
  | { type: 'SET_CHORD_QUALITY'; payload: ChordQuality }
  | { type: 'NEXT_POSITION' }
  | { type: 'PREVIOUS_POSITION' }
  | { type: 'TOGGLE_POSITION'; payload: number }
  | { type: 'SOLO_POSITION'; payload: number }
  | { type: 'TOGGLE_ALL_POSITIONS' }
  | { type: 'TOGGLE_SHOW_PENTATONIC' }
  | { type: 'TOGGLE_SHOW_BLUES' }
  | { type: 'TOGGLE_SHOW_ALL_NOTES' }
  | { type: 'TOGGLE_SHOW_SCALE' }
  | { type: 'SET_SCALE_TYPE'; payload: ScaleType }
  | { type: 'SET_FRET_COUNT'; payload: FretCount };

/** Positions as a sorted, duplicate-free list */
function sortPositions(positions: readonly number[]): number[] {
  return [...new Set(positions)].sort((a, b) => a - b);
}

/** Indices 0…length-1, i.e. every position on the neck */
function allPositions(length: number): number[] {
  return Array.from({ length }, (_, index) => index);
}

/** Whether the selection already covers the chord's whole walk */
function isEverythingSelected(state: CAGEDState): boolean {
  return state.selectedPositions.length >= cagedSequenceLength(state.root, state.fretCount);
}

/**
 * Walk the whole selection one position up or down the neck. Every selected
 * position moves by the same step, so the group keeps its spacing.
 */
function shiftPositions(state: CAGEDState, delta: 1 | -1): CAGEDState {
  const length = cagedSequenceLength(state.root, state.fretCount);
  if (length === 0) return state;
  return {
    ...state,
    selectedPositions: sortPositions(
      state.selectedPositions.map((position) => (position + delta + length) % length)
    ),
  };
}

/**
 * Follow the player's neck. A longer neck only adds shapes at the top of the
 * walk, so an index means the same shape on every neck. Shapes past a shorter
 * neck's last fret drop out, and the top shape left takes over when none stays.
 */
function withFretCount(state: CAGEDState, fretCount: FretCount): CAGEDState {
  if (fretCount === state.fretCount) return state;
  const length = cagedSequenceLength(state.root, fretCount);
  const onNeck = (positions: readonly number[]) => {
    const kept = positions.filter((position) => position < length);
    return kept.length > 0 ? kept : [length - 1];
  };
  return {
    ...state,
    fretCount,
    selectedPositions: isEverythingSelected(state)
      ? allPositions(length)
      : onNeck(state.selectedPositions),
    collapsedSelection: onNeck(state.collapsedSelection),
  };
}

export function cagedReducer(state: CAGEDState, action: CAGEDAction): CAGEDState {
  switch (action.type) {
    case 'SET_ROOT':
      return {
        ...state,
        root: action.payload,
        // The sequence is rebuilt for the new root, so old indices no longer apply.
        // Viewing the whole neck is a view mode, though, so that much carries over.
        selectedPositions: isEverythingSelected(state)
          ? allPositions(cagedSequenceLength(action.payload, state.fretCount))
          : [0],
        collapsedSelection: [0],
      };
    case 'SET_CHORD_QUALITY': {
      let selectedScale = state.selectedScale;
      // Auto-switch Major↔Natural Minor when chord quality changes
      if (action.payload === 'minor' && state.selectedScale === 'major') {
        selectedScale = 'naturalMinor';
      } else if (action.payload === 'major' && state.selectedScale === 'naturalMinor') {
        selectedScale = 'major';
      }
      return {
        ...state,
        chordQuality: action.payload,
        selectedScale,
      };
    }
    case 'NEXT_POSITION':
      return shiftPositions(state, 1);
    case 'PREVIOUS_POSITION':
      return shiftPositions(state, -1);
    case 'TOGGLE_POSITION': {
      const selectedPositions = state.selectedPositions.includes(action.payload)
        ? state.selectedPositions.filter((position) => position !== action.payload)
        : sortPositions([...state.selectedPositions, action.payload]);
      // Always leave at least one shape on the fretboard
      return selectedPositions.length > 0 ? { ...state, selectedPositions } : state;
    }
    case 'SOLO_POSITION':
      return { ...state, selectedPositions: [action.payload] };
    case 'TOGGLE_ALL_POSITIONS': {
      if (!isEverythingSelected(state)) {
        return {
          ...state,
          selectedPositions: allPositions(cagedSequenceLength(state.root, state.fretCount)),
          collapsedSelection: state.selectedPositions,
        };
      }
      // Switching back off restores whatever was selected before
      return {
        ...state,
        selectedPositions: state.collapsedSelection.length > 0 ? state.collapsedSelection : [0],
      };
    }
    case 'TOGGLE_SHOW_PENTATONIC':
      return {
        ...state,
        showPentatonic: !state.showPentatonic,
      };
    // Blues keeps its value while the pentatonic is off
    case 'TOGGLE_SHOW_BLUES':
      return { ...state, showBlues: !state.showBlues };
    case 'TOGGLE_SHOW_ALL_NOTES':
      return {
        ...state,
        showAllNotes: !state.showAllNotes,
      };
    case 'TOGGLE_SHOW_SCALE':
      return {
        ...state,
        showScale: !state.showScale,
      };
    case 'SET_SCALE_TYPE':
      return {
        ...state,
        selectedScale: action.payload,
      };
    case 'SET_FRET_COUNT':
      return withFretCount(state, action.payload);
    default:
      return state;
  }
}

export const initialState: CAGEDState = {
  root: 0,
  chordQuality: 'major',
  selectedPositions: [0],
  collapsedSelection: [0],
  showPentatonic: false,
  showBlues: false,
  showAllNotes: false,
  showScale: false,
  selectedScale: 'major',
  fretCount: FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT,
};

const SCALE_TYPES = Object.keys(SCALE_DEFINITIONS) as ScaleType[];

/**
 * Every setting as it appears in a link: pos=0,2 (or pos=all), scale=<type>
 * only while the scale overlay is on, and blues only while the pentatonic is on
 */
function encodeAll(state: CAGEDState): URLSearchParams {
  return new URLSearchParams({
    key: encodeRoot(state.root),
    q: state.chordQuality,
    pos: isEverythingSelected(state) ? 'all' : state.selectedPositions.join(','),
    penta: state.showPentatonic ? '1' : '0',
    blues: state.showPentatonic && state.showBlues ? '1' : '0',
    notes: state.showAllNotes ? '1' : '0',
    scale: state.showScale ? state.selectedScale : '',
  });
}

/** Settings for a link to this page, leaving out the defaults */
export function encodeCAGED(state: CAGEDState): URLSearchParams {
  return withoutDefaults(encodeAll(state), encodeAll(initialState));
}

/**
 * State from a link on the player's neck; anything missing or unrecognised keeps
 * its default. A position index means the same shape on every neck, since a
 * longer neck only adds shapes at the top of the walk.
 */
export function decodeCAGED(
  params: URLSearchParams,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): CAGEDState {
  const root = parseRoot(params.get('key')) ?? initialState.root;
  const chordQuality = parseEnum(params.get('q'), ['major', 'minor'] as const) ?? 'major';
  const positions = allPositions(cagedSequenceLength(root, fretCount));
  const pos = params.get('pos');
  const selectedPositions =
    pos === 'all' ? positions : parseList(pos, (item) => parseEnum(item, positions));
  const scale = parseEnum(params.get('scale'), SCALE_TYPES);
  return {
    ...initialState,
    root,
    chordQuality,
    selectedPositions: selectedPositions ? sortPositions(selectedPositions) : [0],
    showPentatonic: parseFlag(params.get('penta')) ?? initialState.showPentatonic,
    showBlues: parseFlag(params.get('blues')) ?? initialState.showBlues,
    showAllNotes: parseFlag(params.get('notes')) ?? initialState.showAllNotes,
    showScale: scale !== undefined,
    // With the overlay off, start from the scale that matches the chord, as switching quality does
    selectedScale: scale ?? (chordQuality === 'minor' ? 'naturalMinor' : 'major'),
    fretCount,
  };
}

/**
 * Custom hook for managing CAGED visualizer state using useReducer pattern
 *
 * Provides centralized state management for the CAGED chord system visualizer,
 * including chord selection, quality toggles, position navigation, and display options.
 * Uses reducer pattern for predictable state updates and complex state logic.
 *
 * @returns Object containing:
 *   - state: Current CAGEDState with all visualizer settings
 *   - actions: Object with action creator functions for state updates
 *
 * @example
 * ```typescript
 * const { state, actions } = useCAGEDState();
 *
 * // Change the root to G and reset the selection
 * actions.setRoot(7);
 *
 * // Stack a second position on the fretboard
 * actions.togglePosition(3);
 *
 * // Walk every selected position up the neck
 * actions.nextPosition();
 * ```
 *
 * @stateManagement
 * Any number of positions can be shown at once. The selection is stored as
 * indices into the CAGED sequence, reset when the chord root changes (the
 * sequence is rebuilt) but kept when switching between major/minor quality.
 *
 * @performance
 * Uses useReducer for complex state logic instead of multiple useState hooks,
 * reducing re-renders and improving predictability of state changes.
 */
export function useCAGEDState(): {
  state: CAGEDState;
  actions: {
    setRoot: (root: number) => void;
    setChordQuality: (quality: ChordQuality) => void;
    nextPosition: () => void;
    previousPosition: () => void;
    togglePosition: (position: number) => void;
    soloPosition: (position: number) => void;
    toggleAllPositions: () => void;
    toggleShowPentatonic: () => void;
    toggleShowBlues: () => void;
    toggleShowAllNotes: () => void;
    toggleShowScale: () => void;
    setScaleType: (scaleType: ScaleType) => void;
  };
} {
  const { fretCount } = useFretCount();
  const [state, dispatch] = useReducer(cagedReducer, window.location.search, (search) =>
    decodeCAGED(new URLSearchParams(search), fretCount)
  );
  useEffect(() => dispatch({ type: 'SET_FRET_COUNT', payload: fretCount }), [fretCount]);
  useUrlSync(useMemo(() => encodeCAGED(state), [state]));

  const actions = useMemo(
    () => ({
      setRoot: (root: number) => dispatch({ type: 'SET_ROOT', payload: root }),
      setChordQuality: (quality: ChordQuality) =>
        dispatch({ type: 'SET_CHORD_QUALITY', payload: quality }),
      nextPosition: () => dispatch({ type: 'NEXT_POSITION' }),
      previousPosition: () => dispatch({ type: 'PREVIOUS_POSITION' }),
      togglePosition: (position: number) =>
        dispatch({ type: 'TOGGLE_POSITION', payload: position }),
      soloPosition: (position: number) => dispatch({ type: 'SOLO_POSITION', payload: position }),
      toggleAllPositions: () => dispatch({ type: 'TOGGLE_ALL_POSITIONS' }),
      toggleShowPentatonic: () => dispatch({ type: 'TOGGLE_SHOW_PENTATONIC' }),
      toggleShowBlues: () => dispatch({ type: 'TOGGLE_SHOW_BLUES' }),
      toggleShowAllNotes: () => dispatch({ type: 'TOGGLE_SHOW_ALL_NOTES' }),
      toggleShowScale: () => dispatch({ type: 'TOGGLE_SHOW_SCALE' }),
      setScaleType: (scaleType: ScaleType) =>
        dispatch({ type: 'SET_SCALE_TYPE', payload: scaleType }),
    }),
    []
  );

  return {
    state,
    actions,
  };
}
