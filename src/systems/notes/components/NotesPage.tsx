import { useCallback } from 'react';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import SystemHelp from '@/shared/components/SystemHelp';
import type { FretNumber, StringIndex } from '@/shared/types/core';
import { getNoteNameAtFret, shouldShowNoteName } from '@/shared/utils/musicTheory';
import { NOTES_HELP, ROOT_COLOR, TONE_COLOR, TONES } from '../constants';
import { useNotesKeyboard } from '../hooks/useNotesKeyboard';
import { useNotesState } from '../hooks/useNotesState';
import { rootForPitch, rootName, spellNote, toneAt } from '../utils/notes';
import NotesNavigation from './NotesNavigation';

const never = () => false;

/**
 * Note and interval map
 *
 * Shows where every lit tone sits on the whole neck, relative to a root, and
 * labels each dot with its note name or its interval from the root.
 */
export default function NotesPage() {
  const { state, actions } = useNotesState();
  const { rootPc, tones, intervalLabels } = state;
  const root = rootForPitch(rootPc);

  useNotesKeyboard({
    onNextRoot: actions.nextRoot,
    onPreviousRoot: actions.previousRoot,
    onToggleTone: actions.toggleTone,
    onSoloTone: actions.soloTone,
    onToggleAllTones: actions.toggleAllTones,
    onToggleLabels: actions.toggleLabels,
  });

  const shouldShowDot = useCallback(
    (stringIndex: StringIndex, fret: FretNumber) =>
      tones.includes(toneAt(rootPc, stringIndex, fret)),
    [rootPc, tones]
  );
  const isKeyNote = useCallback(
    (stringIndex: StringIndex, fret: FretNumber) => toneAt(rootPc, stringIndex, fret) === 0,
    [rootPc]
  );
  const getDotStyle = useCallback(
    (stringIndex: StringIndex, fret: FretNumber) => ({
      backgroundColor: toneAt(rootPc, stringIndex, fret) === 0 ? ROOT_COLOR : TONE_COLOR,
    }),
    [rootPc]
  );
  const getDotLabel = useCallback(
    (stringIndex: StringIndex, fret: FretNumber) => {
      const tone = toneAt(rootPc, stringIndex, fret);
      return intervalLabels ? TONES[tone].label : spellNote(rootForPitch(rootPc), tone);
    },
    [rootPc, intervalLabels]
  );

  const name = rootName(root);
  const toneList = tones.map((tone) => TONES[tone].label).join(', ');

  return (
    <div className="max-w-6xl mx-auto p-8">
      <NotesNavigation
        rootPc={rootPc}
        tones={tones}
        intervalLabels={intervalLabels}
        onRootChange={actions.setRoot}
        onPreviousRoot={actions.previousRoot}
        onNextRoot={actions.nextRoot}
        onToggleTone={actions.toggleTone}
        onSoloTone={actions.soloTone}
        onToggleAllTones={actions.toggleAllTones}
        onToggleLabels={actions.toggleLabels}
      />

      <FretboardDisplay
        selectedRoot={name}
        currentPattern={toneList}
        showAllPatterns
        showOverlay={false}
        showNoteNames={false}
        shouldShowDot={shouldShowDot}
        getDotStyle={getDotStyle}
        isKeyNote={isKeyNote}
        shouldShowOverlayDot={never}
        shouldShowNoteName={shouldShowNoteName}
        getNoteNameAtFret={getNoteNameAtFret}
        getDotLabel={getDotLabel}
        ariaLabel={`Guitar fretboard showing ${toneList} from root ${name}, labelled by ${
          intervalLabels ? 'interval' : 'note name'
        }`}
      />

      <SystemHelp content={NOTES_HELP} />
    </div>
  );
}
