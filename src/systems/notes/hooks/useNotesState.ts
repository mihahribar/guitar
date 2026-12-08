import { useMemo, useReducer } from 'react';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { parseFlag, parseRoot, withoutDefaults } from '@/shared/utils/urlParams';
import { rootForPitch } from '../utils/notes';

export interface NotesState {
  /** Pitch class of the selected note (0 = C) */
  rootPc: number;
  /** Show natural note names on every fret, as on the CAGED page */
  showAllNotes: boolean;
}

type NotesAction =
  | { type: 'SET_ROOT'; payload: number }
  | { type: 'SHIFT_ROOT'; payload: 1 | -1 }
  | { type: 'TOGGLE_ALL_NOTES' };

/** Every C on the neck */
export const INITIAL_NOTES_STATE: NotesState = { rootPc: 0, showAllNotes: false };

export function notesReducer(state: NotesState, action: NotesAction): NotesState {
  switch (action.type) {
    case 'SET_ROOT':
      return { ...state, rootPc: action.payload };
    case 'SHIFT_ROOT':
      return { ...state, rootPc: (state.rootPc + action.payload + 12) % 12 };
    case 'TOGGLE_ALL_NOTES':
      return { ...state, showAllNotes: !state.showAllNotes };
    default:
      return state;
  }
}

/** A note as written in a link: the picker's spelling with ASCII accidentals, e.g. `Bb` */
function encodeKey(rootPc: number): string {
  const root = rootForPitch(rootPc);
  return `${root.letter}${root.accidental === -1 ? 'b' : root.accidental === 1 ? '#' : ''}`;
}

function encodeAll(state: NotesState): URLSearchParams {
  return new URLSearchParams({
    key: encodeKey(state.rootPc),
    notes: state.showAllNotes ? '1' : '0',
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
  return {
    rootPc: parseRoot(params.get('key')) ?? INITIAL_NOTES_STATE.rootPc,
    showAllNotes: parseFlag(params.get('notes')) ?? INITIAL_NOTES_STATE.showAllNotes,
  };
}

/** State for the note explorer, kept in the URL so a setup can be shared */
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
      toggleAllNotes: () => dispatch({ type: 'TOGGLE_ALL_NOTES' }),
    }),
    []
  );

  return { state, actions };
}
