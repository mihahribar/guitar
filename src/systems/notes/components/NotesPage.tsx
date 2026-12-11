import { useCallback } from 'react';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import ShortcutList, { type ShortcutGroup } from '@/shared/components/ShortcutList';
import SystemHelp from '@/shared/components/SystemHelp';
import { AllNotesSwitch } from '@/shared/components/ViewSwitches';
import type { FretNumber, StringIndex } from '@/shared/types/core';
import { getNoteAtFret, getNoteNameAtFret, shouldShowNoteName } from '@/shared/utils/musicTheory';
import { ROOT_COLOR } from '@/shared/components/voicing/styles';
import Toolbar from '@/shared/components/Toolbar';
import { NOTES_HELP } from '../constants';
import { useNotesKeyboard } from '../hooks/useNotesKeyboard';
import { useNotesState } from '../hooks/useNotesState';
import { accidentals } from '@/shared/utils/accidentals';
import { KEY_NAMES } from '@/shared/utils/keys';
import NotesNavigation from './NotesNavigation';

const SHORTCUTS: readonly ShortcutGroup[] = [
  {
    label: 'Note',
    shortcuts: [
      { keys: ['←', '→'], action: 'move a semitone' },
      { keys: ['N'], action: 'note names' },
    ],
  },
];

const rootStyle = { backgroundColor: ROOT_COLOR };

/**
 * Note explorer
 *
 * Shows every place one note sits on the neck. Pick the note from the menu,
 * step it a semitone with the arrows, or tap any fret to pick the note there.
 */
export default function NotesPage() {
  const { state, actions } = useNotesState();
  const { rootPc, showAllNotes } = state;
  const name = accidentals(KEY_NAMES.major[rootPc]);

  useNotesKeyboard({
    onNextRoot: actions.nextRoot,
    onPreviousRoot: actions.previousRoot,
    onToggleAllNotes: actions.toggleAllNotes,
  });

  const isSelectedNote = useCallback(
    (stringIndex: StringIndex, fret: FretNumber) => getNoteAtFret(stringIndex, fret) === rootPc,
    [rootPc]
  );
  const getDotStyle = useCallback(() => rootStyle, []);
  const getDotLabel = useCallback(() => name, [name]);
  const { setRoot } = actions;
  const selectFret = useCallback(
    (stringIndex: StringIndex, fret: FretNumber) => setRoot(getNoteAtFret(stringIndex, fret)),
    [setRoot]
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:p-8">
      <NotesNavigation
        rootPc={rootPc}
        onRootChange={actions.setRoot}
        onPreviousRoot={actions.previousRoot}
        onNextRoot={actions.nextRoot}
      />

      <FretboardDisplay
        joined
        showNoteNames={showAllNotes}
        shouldShowDot={isSelectedNote}
        getDotStyle={getDotStyle}
        isKeyNote={isSelectedNote}
        shouldShowNoteName={shouldShowNoteName}
        getNoteNameAtFret={getNoteNameAtFret}
        getDotLabel={getDotLabel}
        onFretSelect={selectFret}
        ariaLabel={`Guitar fretboard showing every ${name}${showAllNotes ? ', with note names' : ''}`}
      />

      <Toolbar
        label="View mode controls"
        joined
        details={
          <>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Tap any fret to pick its note.
            </p>
            <ShortcutList groups={SHORTCUTS} />
          </>
        }
      >
        <AllNotesSwitch checked={showAllNotes} onToggle={actions.toggleAllNotes} />
      </Toolbar>

      <SystemHelp content={NOTES_HELP} />
    </div>
  );
}
