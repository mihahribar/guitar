import { useEffect, useMemo, useReducer } from 'react';
import { FRETBOARD_CONSTANTS, type FretCount } from '@/shared/constants/fretboard';
import { useFretCount } from '@/shared/hooks/fretCount';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { anchoredSelection } from '@/shared/utils/anchoredSelection';
import { nearest } from '@/shared/utils/fretPositions';
import {
  encodeRoot,
  parseEnum,
  parseFlag,
  parseFret,
  parseList,
  parseRoot,
  withoutDefaults,
} from '@/shared/utils/urlParams';
import { DEFAULT_SCALE_ID, SCALES } from '@/shared/constants/scales';
import {
  buildPositions,
  positionIds,
  scaleById,
  type PositionSystem,
  type ScalePosition,
} from '@/shared/utils/scales';

export type LabelMode = 'degrees' | 'notes' | 'none';

const LABEL_MODES: readonly LabelMode[] = ['degrees', 'notes', 'none'];
const SYSTEMS: readonly PositionSystem[] = ['caged', 'nps'];
const SCALE_IDS = SCALES.map((scale) => scale.id);

export interface ScalesState {
  /** Pitch class of the scale root, 0 = C */
  root: number;
  scaleId: string;
  system: PositionSystem;
  /** Selected positions, in chip order; never empty */
  ids: string[];
  anchorFret: number;
  wholeNeck: boolean;
  labels: LabelMode;
  showAllNotes: boolean;
  /** Frets on the player's neck; from the settings, never from a link */
  fretCount: FretCount;
}

const scaleOf = (state: Pick<ScalesState, 'scaleId'>) => scaleById(state.scaleId) ?? SCALES[0];

/** The selection helper for the state's scale and system, whose ids change with them */
function selectionFor(state: ScalesState) {
  return anchoredSelection<ScalesState, string, ScalePosition>({
    allIds: positionIds(scaleOf(state), state.system),
    getIds: (s) => s.ids,
    withIds: (s, ids) => ({ ...s, ids }),
    sequence: (s) => buildPositions(s.root, scaleOf(s), s.system, s.fretCount),
    idOf: (position) => position.id,
    positionOf: (position) => position.startFret,
  });
}

/**
 * After the scale or system changed: keep the ids that still exist, or take
 * the position nearest the anchor, then re-anchor to the lead.
 */
function refit(state: ScalesState): ScalesState {
  const allIds = positionIds(scaleOf(state), state.system);
  const kept = state.ids.filter((id) => allIds.includes(id));
  if (kept.length > 0) return selectionFor(state).reanchor({ ...state, ids: kept });
  const sequence = buildPositions(state.root, scaleOf(state), state.system, state.fretCount);
  const closest = nearest(sequence, (p) => p.startFret, state.anchorFret) ?? sequence[0];
  return { ...state, ids: [closest.id], anchorFret: closest.startFret };
}

function createInitialScalesState(
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): ScalesState {
  const state: ScalesState = {
    // A minor pentatonic, box 1 at fret 5: where most players meet scales
    root: 9,
    scaleId: DEFAULT_SCALE_ID,
    system: 'nps',
    ids: ['0'],
    anchorFret: 5,
    wholeNeck: false,
    labels: 'degrees',
    showAllNotes: false,
    fretCount,
  };
  return selectionFor(state).anchorNear(state, 5);
}

function encodeAll(state: ScalesState): URLSearchParams {
  return new URLSearchParams({
    key: encodeRoot(state.root),
    scale: state.scaleId,
    sys: state.system,
    pos: state.ids.join(','),
    at: String(state.anchorFret),
    neck: state.wholeNeck ? '1' : '0',
    labels: state.labels,
    notes: state.showAllNotes ? '1' : '0',
  });
}

export function encodeScales(state: ScalesState): URLSearchParams {
  return withoutDefaults(encodeAll(state), encodeAll(createInitialScalesState()));
}

/** State from a link on the player's neck; anything unrecognised keeps its default */
export function decodeScales(
  params: URLSearchParams,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): ScalesState {
  const defaults = createInitialScalesState(fretCount);
  const base: ScalesState = {
    ...defaults,
    root: parseRoot(params.get('key')) ?? defaults.root,
    scaleId: parseEnum(params.get('scale'), SCALE_IDS) ?? defaults.scaleId,
    system: parseEnum(params.get('sys'), SYSTEMS) ?? defaults.system,
    ids: parseList(params.get('pos'), (id) => id) ?? defaults.ids,
    // Never trusted as given: refit snaps it to the nearest real position
    anchorFret: parseFret(params.get('at'), fretCount) ?? defaults.anchorFret,
    wholeNeck: parseFlag(params.get('neck')) ?? defaults.wholeNeck,
    labels: parseEnum(params.get('labels'), LABEL_MODES) ?? defaults.labels,
    showAllNotes: parseFlag(params.get('notes')) ?? defaults.showAllNotes,
  };
  return refit(base);
}

type ScalesAction =
  | { type: 'SET_ROOT'; payload: number }
  | { type: 'SET_SCALE'; payload: string }
  | { type: 'SET_SYSTEM'; payload: PositionSystem }
  | { type: 'SET_LABELS'; payload: LabelMode }
  | { type: 'CYCLE_LABELS' }
  | { type: 'NEXT' }
  | { type: 'PREVIOUS' }
  | { type: 'TOGGLE_POSITION'; payload: string }
  | { type: 'SOLO_POSITION'; payload: string }
  | { type: 'TOGGLE_ALL_POSITIONS' }
  | { type: 'TOGGLE_WHOLE_NECK' }
  | { type: 'TOGGLE_SHOW_ALL_NOTES' }
  | { type: 'SET_FRET_COUNT'; payload: FretCount };

function scalesReducer(state: ScalesState, action: ScalesAction): ScalesState {
  const selection = selectionFor(state);
  switch (action.type) {
    case 'SET_ROOT':
      return selection.setRoot(state, action.payload);
    case 'SET_SCALE':
      return refit({ ...state, scaleId: action.payload });
    case 'SET_SYSTEM':
      return refit({ ...state, system: action.payload });
    case 'SET_LABELS':
      return { ...state, labels: action.payload };
    case 'CYCLE_LABELS':
      return {
        ...state,
        labels: LABEL_MODES[(LABEL_MODES.indexOf(state.labels) + 1) % LABEL_MODES.length],
      };
    case 'NEXT':
      return selection.step(state, 1);
    case 'PREVIOUS':
      return selection.step(state, -1);
    case 'TOGGLE_POSITION':
      return selection.toggle(state, action.payload);
    case 'SOLO_POSITION':
      return selection.solo(state, action.payload);
    case 'TOGGLE_ALL_POSITIONS':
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

export function useScalesState() {
  const { fretCount } = useFretCount();
  const [state, dispatch] = useReducer(scalesReducer, window.location.search, (search) =>
    decodeScales(new URLSearchParams(search), fretCount)
  );
  useEffect(() => dispatch({ type: 'SET_FRET_COUNT', payload: fretCount }), [fretCount]);
  useUrlSync(useMemo(() => encodeScales(state), [state]));

  const actions = useMemo(
    () => ({
      setRoot: (root: number) => dispatch({ type: 'SET_ROOT', payload: root }),
      setScale: (id: string) => dispatch({ type: 'SET_SCALE', payload: id }),
      setSystem: (system: PositionSystem) => dispatch({ type: 'SET_SYSTEM', payload: system }),
      setLabels: (labels: LabelMode) => dispatch({ type: 'SET_LABELS', payload: labels }),
      cycleLabels: () => dispatch({ type: 'CYCLE_LABELS' }),
      next: () => dispatch({ type: 'NEXT' }),
      previous: () => dispatch({ type: 'PREVIOUS' }),
      togglePosition: (id: string) => dispatch({ type: 'TOGGLE_POSITION', payload: id }),
      soloPosition: (id: string) => dispatch({ type: 'SOLO_POSITION', payload: id }),
      toggleAllPositions: () => dispatch({ type: 'TOGGLE_ALL_POSITIONS' }),
      toggleWholeNeck: () => dispatch({ type: 'TOGGLE_WHOLE_NECK' }),
      toggleShowAllNotes: () => dispatch({ type: 'TOGGLE_SHOW_ALL_NOTES' }),
    }),
    []
  );

  return { state, actions };
}
