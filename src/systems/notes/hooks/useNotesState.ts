import { useMemo, useReducer } from 'react';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { parseFlag, parseList, parseRoot, withoutDefaults } from '@/shared/utils/urlParams';
import { ALL_TONES, TONES } from '../constants';
import { rootForPitch } from '../utils/notes';

export interface NotesState {
  /** Pitch class of the root (0 = C) */
  rootPc: number;
  /** Lit tones as semitones above the root, sorted, never empty */
  tones: number[];
  /** Label dots with intervals (R, ♭3, 5) instead of note names */
  intervalLabels: boolean;
}

type NotesAction =
  | { type: 'SET_ROOT'; payload: number }
  | { type: 'SHIFT_ROOT'; payload: 1 | -1 }
  | { type: 'TOGGLE_TONE'; payload: number }
  | { type: 'SOLO_TONE'; payload: number }
  | { type: 'TOGGLE_ALL_TONES' }
  | { type: 'TOGGLE_LABELS' };

/** Root C with every note on the neck, labelled by name */
export const INITIAL_NOTES_STATE: NotesState = {
  rootPc: 0,
  tones: [...ALL_TONES],
  intervalLabels: false,
};

const sortTones = (tones: number[]) => [...tones].sort((a, b) => a - b);

export function notesReducer(state: NotesState, action: NotesAction): NotesState {
  switch (action.type) {
    case 'SET_ROOT':
      return { ...state, rootPc: action.payload };
    case 'SHIFT_ROOT':
      return { ...state, rootPc: (state.rootPc + action.payload + 12) % 12 };
    case 'TOGGLE_TONE': {
      const tones = state.tones.includes(action.payload)
        ? state.tones.filter((tone) => tone !== action.payload)
        : sortTones([...state.tones, action.payload]);
      // Always leave at least one tone on the fretboard
      return tones.length > 0 ? { ...state, tones } : state;
    }
    case 'SOLO_TONE':
      return { ...state, tones: [action.payload] };
    case 'TOGGLE_ALL_TONES':
      return {
        ...state,
        tones: state.tones.length < ALL_TONES.length ? [...ALL_TONES] : [0],
      };
    case 'TOGGLE_LABELS':
      return { ...state, intervalLabels: !state.intervalLabels };
    default:
      return state;
  }
}

/** A tone as written in a link; accepts `b3` and `♭3`, any case for `R` */
function parseTone(item: string): number | undefined {
  const token = item.replace('♭', 'b').toLowerCase();
  const tone = TONES.find((candidate) => candidate.token.toLowerCase() === token);
  return tone?.semitones;
}

/** A root as written in a link: the picker's spelling with ASCII accidentals, e.g. `Bb` */
function encodeKey(rootPc: number): string {
  const root = rootForPitch(rootPc);
  return `${root.letter}${root.accidental === -1 ? 'b' : root.accidental === 1 ? '#' : ''}`;
}

function encodeAll(state: NotesState): URLSearchParams {
  return new URLSearchParams({
    key: encodeKey(state.rootPc),
    tones: state.tones.map((tone) => TONES[tone].token).join(','),
    int: state.intervalLabels ? '1' : '0',
  });
}

/** Settings for a link to this page, leaving out the defaults */
export function encodeNotes(state: NotesState): URLSearchParams {
  return withoutDefaults(encodeAll(state), encodeAll(INITIAL_NOTES_STATE));
}

/**
 * State from a link; anything missing or unrecognised keeps its default. A
 * sharp key such as `C#` lands on the picker's spelling of that pitch (D♭).
 */
export function decodeNotes(params: URLSearchParams): NotesState {
  const tones = parseList(params.get('tones'), parseTone);
  return {
    rootPc: parseRoot(params.get('key')) ?? INITIAL_NOTES_STATE.rootPc,
    tones: tones ? sortTones(tones) : INITIAL_NOTES_STATE.tones,
    intervalLabels: parseFlag(params.get('int')) ?? INITIAL_NOTES_STATE.intervalLabels,
  };
}

/** State for the note and interval map, kept in the URL so a setup can be shared */
export function useNotesState() {
  const [state, dispatch] = useReducer(notesReducer, window.location.search, (search) =>
    decodeNotes(new URLSearchParams(search))
  );
  useUrlSync(useMemo(() => encodeNotes(state), [state]));

  const actions = useMemo(
    () => ({
      setRoot: (rootPc: number) => dispatch({ type: 'SET_ROOT', payload: rootPc }),
      nextRoot: () => dispatch({ type: 'SHIFT_ROOT', payload: 1 }),
      previousRoot: () => dispatch({ type: 'SHIFT_ROOT', payload: -1 }),
      toggleTone: (tone: number) => dispatch({ type: 'TOGGLE_TONE', payload: tone }),
      soloTone: (tone: number) => dispatch({ type: 'SOLO_TONE', payload: tone }),
      toggleAllTones: () => dispatch({ type: 'TOGGLE_ALL_TONES' }),
      toggleLabels: () => dispatch({ type: 'TOGGLE_LABELS' }),
    }),
    []
  );

  return { state, actions };
}
