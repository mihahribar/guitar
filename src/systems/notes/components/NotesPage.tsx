import { useCallback } from 'react';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import SystemHelp from '@/shared/components/SystemHelp';
import ToggleSwitch from '@/shared/components/ToggleSwitch';
import type { FretNumber, StringIndex } from '@/shared/types/core';
import { getNoteAtFret, getNoteNameAtFret, shouldShowNoteName } from '@/shared/utils/musicTheory';
import { NOTES_HELP, ROOT_COLOR } from '../constants';
import { useNotesKeyboard } from '../hooks/useNotesKeyboard';
import { useNotesState } from '../hooks/useNotesState';
import { rootForPitch, rootName } from '../utils/notes';
import NotesNavigation from './NotesNavigation';

const never = () => false;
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
  const name = rootName(rootForPitch(rootPc));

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
    <div className="max-w-6xl mx-auto p-8">
      <NotesNavigation
        rootPc={rootPc}
        onRootChange={actions.setRoot}
        onPreviousRoot={actions.previousRoot}
        onNextRoot={actions.nextRoot}
      />

      <FretboardDisplay
        selectedRoot={name}
        showAllPatterns
        showOverlay={false}
        showNoteNames={showAllNotes}
        shouldShowDot={isSelectedNote}
        getDotStyle={getDotStyle}
        isKeyNote={isSelectedNote}
        shouldShowOverlayDot={never}
        shouldShowNoteName={shouldShowNoteName}
        getNoteNameAtFret={getNoteNameAtFret}
        getDotLabel={getDotLabel}
        onFretSelect={selectFret}
        ariaLabel={`Guitar fretboard showing every ${name}${showAllNotes ? ', with note names' : ''}`}
      />

      {/* Under the fretboard, as on the CAGED page */}
      <section className="mt-6 mb-4" aria-label="View mode controls">
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <ToggleSwitch
            label="All Notes"
            checked={showAllNotes}
            onToggle={actions.toggleAllNotes}
            color="blue"
            ariaLabel={
              showAllNotes ? 'Hide note names on fretboard' : 'Show note names on fretboard'
            }
          />
        </div>
      </section>

      <SystemHelp content={NOTES_HELP} />
    </div>
  );
}
