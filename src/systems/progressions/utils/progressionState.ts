import type { KeyMode } from '@/shared/utils/keys';
/**
 * What the progressions page shows, how it changes, and how it reads and
 * writes its link: `key=Bb&q=minor&chords=7&prog=2-5-1&set=dgbe&at=5&notes=1`. Settings that
 * match the defaults are left out of the link.
 */

import { FRETBOARD_CONSTANTS } from '@/shared/constants/fretboard';
import {
  parseEnum,
  parseFlag,
  parseInteger,
  parseRoot,
  withoutDefaults,
} from '@/shared/utils/urlParams';
import { FAMILIES, FAMILY_ORDER } from '../system';
import type { Degree, Family } from '../types';
import { KEY_NAMES } from '@/shared/utils/keys';
import { chordInKey } from './harmony';
import { nearestVoicing } from '@/shared/utils/voicings';

/** The most chords a progression holds */
export const MAX_CHORDS = 8;

/** Fewer chords than this is a draft: it is shown but not voice-led or put in a link */
export const MIN_CHORDS = 2;

const DEFAULT_DEGREES: readonly Degree[] = [2, 5, 1];

export interface ProgressionState {
  /** Pitch class of the key note (0 = C) */
  key: number;
  mode: KeyMode;
  family: Family;
  /** Scale degrees in order; repeats allowed, 0 to MAX_CHORDS while editing */
  degrees: Degree[];
  /** Id of a string set of the current family */
  stringSet: string;
  /** Position of the first chord's voicing; always a real voicing when one exists */
  startFret: number;
  /** Index of the chord on the fretboard */
  step: number;
  /** Show natural note names on every fret, as on the other neck pages */
  showAllNotes: boolean;
}

export type ProgressionAction =
  | { type: 'SET_KEY'; payload: number }
  | { type: 'SET_MODE'; payload: KeyMode }
  | { type: 'SET_FAMILY'; payload: Family }
  | { type: 'SET_STRING_SET'; payload: string }
  | { type: 'SETS_UP' }
  | { type: 'SETS_DOWN' }
  | { type: 'SET_PROGRESSION'; payload: readonly Degree[] }
  | { type: 'APPEND_DEGREE'; payload: Degree }
  | { type: 'REMOVE_AT'; payload: number }
  | { type: 'MOVE_CHORD'; payload: { from: number; to: number } }
  | { type: 'CLEAR' }
  | { type: 'NEXT_CHORD' }
  | { type: 'PREVIOUS_CHORD' }
  | { type: 'GO_TO_CHORD'; payload: number }
  | { type: 'FIRST_NEXT' }
  | { type: 'FIRST_PREVIOUS' }
  | { type: 'TOGGLE_ALL_NOTES' };

/** Every voicing of the first chord on the current string set, ordered up the neck */
export function firstChordSequence(state: ProgressionState) {
  const [first] = state.degrees;
  if (first === undefined) return [];
  return FAMILIES[state.family].sequence(
    chordInKey(state.key, state.mode, first, state.family),
    state.stringSet
  );
}

/** Move the first chord to its voicing nearest `nearFret` */
function snapStart(state: ProgressionState, nearFret = state.startFret): ProgressionState {
  const start = nearestVoicing(firstChordSequence(state), nearFret);
  return { ...state, startFret: start?.position ?? nearFret };
}

/** ii-V-I in the key with the first chord at its lowest spot on the family's default set */
export function initialProgression(
  key = 0,
  family: Family = 'triads',
  mode: KeyMode = 'major'
): ProgressionState {
  return snapStart(
    {
      key,
      mode,
      family,
      degrees: [...DEFAULT_DEGREES],
      stringSet: FAMILIES[family].defaultSet,
      startFret: 0,
      step: 0,
      showAllNotes: false,
    },
    0
  );
}

const wrap = (index: number, length: number) => ((index % length) + length) % length;

function shiftSet(state: ProgressionState, delta: 1 | -1): ProgressionState {
  const sets = FAMILIES[state.family].stringSets;
  const index = sets.findIndex((set) => set.id === state.stringSet) + delta;
  if (index < 0 || index >= sets.length) return state;
  return snapStart({ ...state, stringSet: sets[index].id });
}

function walkStart(state: ProgressionState, delta: 1 | -1): ProgressionState {
  const sequence = firstChordSequence(state);
  const index = sequence.findIndex((voicing) => voicing.position === state.startFret);
  if (index < 0) return state;
  return { ...state, startFret: sequence[wrap(index + delta, sequence.length)].position };
}

export function progressionReducer(
  state: ProgressionState,
  action: ProgressionAction
): ProgressionState {
  const count = state.degrees.length;

  switch (action.type) {
    case 'SET_KEY':
      return snapStart({ ...state, key: action.payload });
    case 'SET_MODE':
      // The degrees stay, so ii-V-I in major becomes ii°-V-i in minor
      return snapStart({ ...state, mode: action.payload });
    case 'SET_FAMILY':
      if (action.payload === state.family) return state;
      return snapStart({
        ...state,
        family: action.payload,
        stringSet: FAMILIES[action.payload].defaultSet,
      });
    case 'SET_STRING_SET':
      if (!FAMILIES[state.family].stringSets.some((set) => set.id === action.payload)) return state;
      return snapStart({ ...state, stringSet: action.payload });
    case 'SETS_UP':
      return shiftSet(state, 1);
    case 'SETS_DOWN':
      return shiftSet(state, -1);
    case 'SET_PROGRESSION':
      return snapStart({ ...state, degrees: action.payload.slice(0, MAX_CHORDS), step: 0 });
    case 'APPEND_DEGREE':
      if (count >= MAX_CHORDS) return state;
      return snapStart({ ...state, degrees: [...state.degrees, action.payload] });
    case 'REMOVE_AT': {
      const index = action.payload;
      if (index < 0 || index >= count) return state;
      const degrees = state.degrees.filter((_, i) => i !== index);
      // The chord on the neck stays on the neck; removing it shows the one that took its place
      const step = index < state.step ? state.step - 1 : state.step;
      return snapStart({
        ...state,
        degrees,
        step: Math.max(0, Math.min(step, degrees.length - 1)),
      });
    }
    case 'MOVE_CHORD': {
      const { from, to } = action.payload;
      if (from === to || from < 0 || from >= count || to < 0 || to >= count) return state;
      const degrees = [...state.degrees];
      const [moved] = degrees.splice(from, 1);
      degrees.splice(to, 0, moved);
      // The chord on the neck keeps being shown wherever it ends up
      let step = state.step;
      if (step === from) step = to;
      else if (from < step && to >= step) step -= 1;
      else if (from > step && to <= step) step += 1;
      return snapStart({ ...state, degrees, step });
    }
    case 'CLEAR':
      return { ...state, degrees: [], step: 0 };
    case 'NEXT_CHORD':
      return count > 0 ? { ...state, step: wrap(state.step + 1, count) } : state;
    case 'PREVIOUS_CHORD':
      return count > 0 ? { ...state, step: wrap(state.step - 1, count) } : state;
    case 'GO_TO_CHORD':
      return action.payload >= 0 && action.payload < count
        ? { ...state, step: action.payload }
        : state;
    case 'FIRST_NEXT':
      return walkStart(state, 1);
    case 'FIRST_PREVIOUS':
      return walkStart(state, -1);
    case 'TOGGLE_ALL_NOTES':
      return { ...state, showAllNotes: !state.showAllNotes };
    default:
      return state;
  }
}

function encodeAll(state: ProgressionState): URLSearchParams {
  return new URLSearchParams({
    key: KEY_NAMES[state.mode][state.key],
    q: state.mode,
    chords: FAMILIES[state.family].linkValue,
    prog: state.degrees.join('-'),
    set: state.stringSet,
    at: String(state.startFret),
    notes: state.showAllNotes ? '1' : '0',
  });
}

/** The link's query for a state; a draft of under two chords leaves out `prog` and `at` */
export function encodeProgression(state: ProgressionState): URLSearchParams {
  const defaults = encodeAll(
    // The first chord's lowest spot for this same key, progression and set
    snapStart({ ...state, startFret: 0 }, 0)
  );
  defaults.set('key', KEY_NAMES[state.mode][0]);
  defaults.set('q', 'major');
  defaults.set('chords', FAMILIES.triads.linkValue);
  defaults.set('prog', DEFAULT_DEGREES.join('-'));
  defaults.set('set', FAMILIES[state.family].defaultSet);
  defaults.set('notes', '0');

  const params = encodeAll(state);
  if (state.degrees.length < MIN_CHORDS) {
    params.delete('prog');
    params.delete('at');
  }
  return withoutDefaults(params, defaults);
}

/** Degrees as written in a link, e.g. `2-5-1`; 2 to 8 of them, repeats allowed */
function parseDegrees(value: string | null): Degree[] | undefined {
  if (!value || !new RegExp(`^[1-7](-[1-7]){${MIN_CHORDS - 1},${MAX_CHORDS - 1}}$`).test(value)) {
    return undefined;
  }
  return value.split('-').map((degree) => Number(degree) as Degree);
}

/** Settings from a link; anything missing or unrecognised keeps its default */
export function decodeProgression(params: URLSearchParams): ProgressionState {
  const key = parseRoot(params.get('key')) ?? 0;
  const mode = parseEnum(params.get('q'), ['major', 'minor'] as const) ?? 'major';
  const family =
    FAMILY_ORDER.find((option) => FAMILIES[option].linkValue === params.get('chords')) ?? 'triads';
  const setName = params.get('set')?.toLowerCase();
  const stringSet =
    FAMILIES[family].stringSets.find((set) => set.id.toLowerCase() === setName)?.id ??
    FAMILIES[family].defaultSet;
  const state: ProgressionState = {
    key,
    mode,
    family,
    degrees: parseDegrees(params.get('prog')) ?? [...DEFAULT_DEGREES],
    stringSet,
    startFret: 0,
    step: 0,
    showAllNotes: parseFlag(params.get('notes')) ?? false,
  };
  // Never trusted as given: snaps to the nearest real voicing
  // Progressions stays on the default 21-fret neck, as its full chords come from the chord finder
  return snapStart(
    state,
    parseInteger(params.get('at'), 0, FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT) ?? 0
  );
}
