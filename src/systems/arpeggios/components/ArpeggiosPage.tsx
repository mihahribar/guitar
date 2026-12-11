import FretboardDisplay from '@/shared/components/FretboardDisplay';
import SystemHelp from '@/shared/components/SystemHelp';
import { getNoteNameAtFret, shouldShowNoteName } from '@/shared/utils/musicTheory';
import { ARPEGGIOS_HELP } from '../constants/help';
import { useSelectionKeyboard } from '@/shared/hooks/useSelectionKeyboard';
import { FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import { useArpeggiosLogic } from '../hooks/useArpeggiosLogic';
import { useArpeggiosState } from '../hooks/useArpeggiosState';
import { arpeggioChordName } from '../constants/types';
import ArpeggiosNavigation from './ArpeggiosNavigation';
import ArpeggiosToggles from './ArpeggiosToggles';

/**
 * Triad and seventh arpeggios in the five CAGED positions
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

  useSelectionKeyboard({
    count: FULL_CAGED_SEQUENCE.length,
    onNext: actions.next,
    onPrevious: actions.previous,
    onUp: actions.qualityPrevious,
    onDown: actions.qualityNext,
    onToggle: (index) => actions.toggleShape(FULL_CAGED_SEQUENCE[index]),
    onSolo: (index) => actions.soloShape(FULL_CAGED_SEQUENCE[index]),
    onToggleAll: actions.toggleAllShapes,
    onToggleWholeNeck: actions.toggleWholeNeck,
    onToggleShowAllNotes: actions.toggleShowAllNotes,
  });

  const chordName = arpeggioChordName(root, quality);
  const selectionLabel = `${chordName} ${shapes.join(', ')} ${shapes.length === 1 ? 'shape' : 'shapes'}`;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:p-8">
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
        joined
        showNoteNames={showAllNotes}
        shouldShowDot={shouldShowDot}
        getDotStyle={getDotStyle}
        isKeyNote={isKeyNote}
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
