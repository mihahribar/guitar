import FretboardDisplay from '@/shared/components/FretboardDisplay';
import SystemHelp from '@/shared/components/SystemHelp';
import {
  CHROMATIC_TO_NOTE_NAME,
  getNoteNameAtFret,
  shouldShowNoteName,
} from '@/shared/utils/musicTheory';
import { ARPEGGIOS_HELP } from '../constants/help';
import { useArpeggiosKeyboard } from '../hooks/useArpeggiosKeyboard';
import { useArpeggiosLogic } from '../hooks/useArpeggiosLogic';
import { useArpeggiosState } from '../hooks/useArpeggiosState';
import { arpeggioChordName } from '../constants/types';
import ArpeggiosNavigation from './ArpeggiosNavigation';
import ArpeggiosToggles from './ArpeggiosToggles';

const never = () => false;

/**
 * Seventh arpeggios in the five CAGED positions
 *
 * Each position shows every chord tone inside one CAGED shape's fret window,
 * labelled by chord tone and coloured by shape. Any number of shapes can be
 * stacked on the fretboard at once.
 */
export default function ArpeggiosPage() {
  const { state, actions } = useArpeggiosState();
  const { root, quality, shapes, wholeNeck, showAllNotes } = state;
  const { fretRange, shouldShowDot, getDotStyle, getDotLabel, isKeyNote, scrollToFret } =
    useArpeggiosLogic(state);

  useArpeggiosKeyboard({
    onNext: actions.next,
    onPrevious: actions.previous,
    onQualityNext: actions.qualityNext,
    onQualityPrevious: actions.qualityPrevious,
    onToggleShape: actions.toggleShape,
    onSoloShape: actions.soloShape,
    onToggleAllShapes: actions.toggleAllShapes,
    onToggleWholeNeck: actions.toggleWholeNeck,
    onToggleShowAllNotes: actions.toggleShowAllNotes,
  });

  const rootName = CHROMATIC_TO_NOTE_NAME[root];
  const chordName = arpeggioChordName(root, quality);
  const selectionLabel = `${chordName} ${shapes.join(', ')} ${shapes.length === 1 ? 'shape' : 'shapes'}`;

  return (
    <div className="max-w-6xl mx-auto p-8">
      <ArpeggiosNavigation
        root={root}
        quality={quality}
        shapes={shapes}
        onRootChange={actions.setRoot}
        onFamilyChange={actions.setFamily}
        onQualityChange={actions.setQuality}
        onPrevious={actions.previous}
        onNext={actions.next}
        onToggleShape={actions.toggleShape}
        onSoloShape={actions.soloShape}
        onToggleAllShapes={actions.toggleAllShapes}
      />

      <FretboardDisplay
        selectedRoot={rootName}
        currentPattern={selectionLabel}
        showAllPatterns={wholeNeck}
        showOverlay={false}
        showNoteNames={showAllNotes}
        shouldShowDot={shouldShowDot}
        getDotStyle={getDotStyle}
        isKeyNote={isKeyNote}
        shouldShowOverlayDot={never}
        shouldShowNoteName={shouldShowNoteName}
        getNoteNameAtFret={getNoteNameAtFret}
        getDotLabel={getDotLabel}
        ariaLabel={`Guitar fretboard showing the ${selectionLabel} arpeggio${
          wholeNeck ? ' along the whole neck' : ''
        }`}
        scrollToFret={scrollToFret}
      />

      <ArpeggiosToggles
        root={root}
        quality={quality}
        shapes={shapes}
        fretRange={fretRange}
        wholeNeck={wholeNeck}
        showAllNotes={showAllNotes}
        onToggleWholeNeck={actions.toggleWholeNeck}
        onToggleShowAllNotes={actions.toggleShowAllNotes}
      />

      <SystemHelp content={ARPEGGIOS_HELP} />
    </div>
  );
}
