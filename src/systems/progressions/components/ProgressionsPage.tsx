import { accidentals } from '@/shared/utils/accidentals';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import SystemHelp from '@/shared/components/SystemHelp';
import Toolbar from '@/shared/components/Toolbar';
import { AllNotesSwitch } from '@/shared/components/ViewSwitches';
import { getNoteNameAtFret, shouldShowNoteName } from '@/shared/utils/musicTheory';
import { PROGRESSIONS_HELP } from '../constants/help';
import { useProgressionKeyboard } from '../hooks/useProgressionKeyboard';
import { useProgressionLogic } from '../hooks/useProgressionLogic';
import { useProgressionState } from '../hooks/useProgressionState';
import ProgressionCaption from './ProgressionCaption';
import { KEY_NAMES } from '@/shared/utils/keys';
import ProgressionControls from './ProgressionControls';
import ProgressionStrip from './ProgressionStrip';

const never = () => false;

/**
 * Chords in a major or minor key, one at a time: the current chord as solid dots, the
 * next chord as dashed ghosts, and a ring on each note the next chord keeps.
 * Each chord's voicing is chosen so the fingers move as little as possible.
 */
export default function ProgressionsPage() {
  const { state, actions } = useProgressionState();
  const {
    chords,
    inversions,
    current,
    currentChord,
    nextChord,
    isDraft,
    shouldShowDot,
    getDotStyle,
    getDotLabel,
    getDotDescription,
    scrollToFret,
  } = useProgressionLogic(state);
  useProgressionKeyboard(actions);

  const keyName = `${accidentals(KEY_NAMES[state.mode][state.key])} ${state.mode}`;
  const showing = currentChord
    ? `${currentChord.name} (${currentChord.numeral})${nextChord ? `, then ${nextChord.name}` : ''}`
    : 'no chord';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:p-8">
      <ProgressionControls state={state} actions={actions} />
      <ProgressionStrip chords={chords} step={state.step} actions={actions} />

      {isDraft && (
        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mb-4" role="status">
          Add at least two chords to see how they connect.
        </p>
      )}

      <FretboardDisplay
        joined
        showNoteNames={state.showAllNotes}
        shouldShowDot={shouldShowDot}
        getDotStyle={getDotStyle}
        getDotLabel={getDotLabel}
        getDotDescription={getDotDescription}
        isKeyNote={never}
        shouldShowNoteName={shouldShowNoteName}
        getNoteNameAtFret={getNoteNameAtFret}
        ariaLabel={`Guitar fretboard in ${keyName} showing ${showing}`}
        scrollToFret={scrollToFret}
      />

      <Toolbar
        label="View mode controls"
        joined
        caption={
          <ProgressionCaption
            keyName={keyName}
            chord={currentChord}
            voicing={current}
            inversions={inversions}
          />
        }
        details={
          isDraft ? undefined : (
            <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3.5 h-3.5 rounded-full bg-gray-500" aria-hidden />
                this chord
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block w-3.5 h-3.5 rounded-full border-2 border-dashed border-gray-500"
                  aria-hidden
                />
                next chord
              </span>
              <span className="flex items-center gap-1.5 fretboard-rings">
                <span
                  className="inline-block w-3.5 h-3.5 rounded-full bg-gray-500"
                  style={{ boxShadow: '0 0 0 2px var(--ring-key)' }}
                  aria-hidden
                />
                stays for the next chord
              </span>
            </p>
          )
        }
      >
        <AllNotesSwitch checked={state.showAllNotes} onToggle={actions.toggleAllNotes} />
      </Toolbar>

      <SystemHelp content={PROGRESSIONS_HELP} />
    </div>
  );
}
