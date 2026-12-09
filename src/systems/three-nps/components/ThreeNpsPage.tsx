import FretboardDisplay from '@/shared/components/FretboardDisplay';
import SystemHelp from '@/shared/components/SystemHelp';
import {
  CHROMATIC_TO_NOTE_NAME,
  getNoteNameAtFret,
  shouldShowNoteName,
} from '@/shared/utils/musicTheory';
import { useSelectionKeyboard } from '@/shared/hooks/useSelectionKeyboard';
import { useThreeNpsLogic } from '../hooks/useThreeNpsLogic';
import { useThreeNpsState } from '../hooks/useThreeNpsState';
import { MODES, THREE_NPS_HELP } from '../constants';
import type { ModeDegree } from '../types';
import ThreeNpsNavigation from './ThreeNpsNavigation';
import ThreeNpsToggles from './ThreeNpsToggles';

/**
 * 3NPS (three notes per string) major scale visualizer
 *
 * Walks the parent major scale up the neck as 2-string "dominoes" (or full
 * 6-string positions), one per mode, each mode with its own colour. Any number
 * of modes can be stacked on the fretboard at once.
 */
export default function ThreeNpsPage() {
  const { state, actions } = useThreeNpsState();
  const { root, lowString, degrees, wholeNeck, allStrings, showAllNotes } = state;
  const {
    soloDegree,
    fretRange,
    shouldShowDot,
    getDotStyle,
    isKeyNote,
    keyNoteIndicator,
    scrollToFret,
  } = useThreeNpsLogic(state);

  useSelectionKeyboard({
    count: MODES.length,
    onNext: actions.next,
    onPrevious: actions.previous,
    // In the all-strings view there is no string pair to move
    onUp: allStrings ? undefined : actions.pairUp,
    onDown: allStrings ? undefined : actions.pairDown,
    onToggle: (index) => actions.toggleMode(index as ModeDegree),
    onSolo: (index) => actions.soloMode(index as ModeDegree),
    onToggleAll: actions.toggleAllModes,
    onToggleWholeNeck: actions.toggleWholeNeck,
    onToggleShowAllNotes: actions.toggleShowAllNotes,
    letters: { a: actions.toggleAllStrings },
  });

  const rootName = CHROMATIC_TO_NOTE_NAME[root];
  const selectionLabel =
    soloDegree !== undefined
      ? `${MODES[soloDegree].name} pattern`
      : `${degrees.map((degree) => MODES[degree].name).join(', ')} patterns`;

  return (
    <div className="max-w-6xl mx-auto p-8">
      <ThreeNpsNavigation
        root={root}
        lowString={lowString}
        degrees={degrees}
        allStrings={allStrings}
        onRootChange={actions.setRoot}
        onStringPairChange={actions.setStringPair}
        onPrevious={actions.previous}
        onNext={actions.next}
        onToggleMode={actions.toggleMode}
        onSoloMode={actions.soloMode}
        onToggleAllModes={actions.toggleAllModes}
      />

      <FretboardDisplay
        showNoteNames={showAllNotes}
        shouldShowDot={shouldShowDot}
        getDotStyle={getDotStyle}
        isKeyNote={isKeyNote}
        shouldShowNoteName={shouldShowNoteName}
        getNoteNameAtFret={getNoteNameAtFret}
        ariaLabel={`Guitar fretboard showing ${rootName} major 3 notes per string ${selectionLabel}${
          wholeNeck ? ' along the whole neck' : ''
        }`}
        keyNoteIndicator={keyNoteIndicator}
        scrollToFret={scrollToFret}
      />

      <ThreeNpsToggles
        root={root}
        lowString={lowString}
        degrees={degrees}
        fretRange={fretRange}
        wholeNeck={wholeNeck}
        allStrings={allStrings}
        showAllNotes={showAllNotes}
        onToggleWholeNeck={actions.toggleWholeNeck}
        onToggleAllStrings={actions.toggleAllStrings}
        onToggleShowAllNotes={actions.toggleShowAllNotes}
      />

      <SystemHelp content={THREE_NPS_HELP} />
    </div>
  );
}
