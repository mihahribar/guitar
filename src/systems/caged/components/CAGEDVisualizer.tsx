import { CAGED_SHAPES_BY_QUALITY } from '@/shared/constants/cagedShapes';
import { useMemo } from 'react';
import { useCAGEDSequence } from '../hooks/useCAGEDSequence';
import { useCAGEDState } from '../hooks/useCAGEDState';
import CAGEDNavigation from './CAGEDNavigation';
import ViewModeToggles from './ViewModeToggles';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import { useSelectionKeyboard } from '@/shared/hooks/useSelectionKeyboard';
import { NOTE_NAMES } from '@/shared/utils/musicTheory';
import { buildNeckDots } from '@/shared/utils/neckDots';
import { cagedNeckLayers } from '../utils/cagedNeck';
import { centerFret, fretSpan } from '@/shared/utils/fretPositions';
import { expandShapeFrets } from '@/shared/utils/cagedPositions';

/**
 * Main CAGED chord system visualizer component
 *
 * Orchestrates the complete CAGED visualization experience by combining state management,
 * music theory calculations, and user interaction. Provides interactive fretboard display
 * with multiple viewing modes, keyboard navigation, and educational overlays.
 *
 * @returns JSX component with complete CAGED visualizer interface
 *
 * @features
 * - Interactive fretboard with CAGED chord shapes
 * - Major and minor chord quality support
 * - Multiple display modes (single shape, all shapes, pentatonic overlay)
 * - Keyboard navigation and accessibility features
 * - Responsive design for mobile and desktop
 * - Real-time visual feedback and educational information
 *
 * @stateManagement
 * Uses multiple custom hooks for separation of concerns:
 * - useCAGEDState: Global visualizer state (selected root, mode toggles)
 * - cagedNeckLayers: what the neck draws, built by buildNeckDots
 * - useCAGEDSequence: Dynamic chord sequence generation
 * - useSelectionKeyboard: the keyboard shortcuts the pattern pages share
 *
 * @musicTheory
 * Implements complete CAGED system with:
 * - 5 moveable chord shapes (C, A, G, E, D)
 * - Major and minor chord variations
 * - Pentatonic scale overlays
 * - Root note identification and highlighting
 * - Gradient blending for overlapping shapes
 */
export default function CAGEDVisualizer() {
  const { state, actions } = useCAGEDState();
  const {
    root,
    chordQuality,
    selectedPositions,
    showPentatonic,
    showBlues,
    showAllNotes,
    showScale,
    selectedScale,
    fretCount,
  } = state;

  const rootName = NOTE_NAMES[root];
  const cagedSequence = useCAGEDSequence(root, fretCount);

  // Entries of the (extended) CAGED walk that are currently drawn. The shape letter
  // and the actual base fret both come from the tuple — the same shape can appear
  // multiple times across the neck so we can't look base position up by shape letter.
  const selectedEntries = useMemo(() => {
    const entries = selectedPositions
      .map((position) => cagedSequence[position])
      .filter((entry) => entry !== undefined);
    return entries.length > 0 ? entries : cagedSequence.slice(0, 1);
  }, [selectedPositions, cagedSequence]);

  // Every position selected = the full-neck view, where the overlays cover the
  // whole fretboard instead of boxing themselves around the selected shapes.
  const showAllShapes = selectedPositions.length >= cagedSequence.length;

  // What the neck draws: the selected shapes and the overlays that are on
  const neck = useMemo(
    () =>
      buildNeckDots(
        cagedNeckLayers({
          root,
          chordQuality,
          entries: selectedEntries,
          showAllShapes,
          showPentatonic,
          showBlues,
          showScale,
          selectedScale,
          fretCount,
        })
      ),
    [
      root,
      chordQuality,
      selectedEntries,
      showAllShapes,
      showPentatonic,
      showBlues,
      showScale,
      selectedScale,
      fretCount,
    ]
  );

  // The frets spanned by the selected shapes, named under the neck and used as the
  // horizontal scroll target. Skipped in the full-neck view, which has nothing to follow.
  const fretRange = useMemo(() => {
    if (showAllShapes) return undefined;
    const frets = selectedEntries.flatMap(({ shape, basePosition }) =>
      expandShapeFrets(CAGED_SHAPES_BY_QUALITY[chordQuality][shape].pattern, basePosition)
    );
    return fretSpan(frets);
  }, [showAllShapes, selectedEntries, chordQuality]);
  const activeCenterFret = centerFret(fretRange);

  // CAGED has no separate whole-neck switch: every position selected is the
  // whole neck, so Space selects every position, as 0 does
  useSelectionKeyboard({
    count: cagedSequence.length,
    onToggle: actions.togglePosition,
    onSolo: actions.soloPosition,
    onToggleAll: actions.toggleAllPositions,
    onPrevious: actions.previousPosition,
    onNext: actions.nextPosition,
    onToggleWholeNeck: actions.toggleAllPositions,
    onToggleShowAllNotes: actions.toggleShowAllNotes,
    letters: { s: actions.toggleShowPentatonic, m: actions.toggleShowScale },
  });

  const selectionLabel = showAllShapes
    ? 'all CAGED positions'
    : selectedEntries
        .map(({ shape, basePosition }) => `${shape} shape at fret ${basePosition}`)
        .join(', ');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:p-8">
      <CAGEDNavigation
        root={root}
        chordQuality={chordQuality}
        selectedPositions={selectedPositions}
        cagedSequence={cagedSequence}
        onRootChange={actions.setRoot}
        onChordQualityChange={actions.setChordQuality}
        onPreviousPosition={actions.previousPosition}
        onNextPosition={actions.nextPosition}
        onTogglePosition={actions.togglePosition}
        onSoloPosition={actions.soloPosition}
      />

      <FretboardDisplay
        joined
        neck={neck}
        showNoteNames={showAllNotes}
        ariaLabel={`Guitar fretboard showing ${rootName} ${chordQuality} chord — ${selectionLabel}`}
        scrollToFret={activeCenterFret}
      />

      <ViewModeToggles
        rootName={rootName}
        chordQuality={chordQuality}
        selectedEntries={selectedEntries}
        fretRange={fretRange}
        showAllShapes={showAllShapes}
        showPentatonic={showPentatonic}
        showBlues={showBlues}
        showAllNotes={showAllNotes}
        showScale={showScale}
        selectedScale={selectedScale}
        onToggleShowAllShapes={actions.toggleAllPositions}
        onToggleShowPentatonic={actions.toggleShowPentatonic}
        onToggleShowBlues={actions.toggleShowBlues}
        onToggleShowAllNotes={actions.toggleShowAllNotes}
        onToggleShowScale={actions.toggleShowScale}
        onSetScaleType={actions.setScaleType}
      />
    </div>
  );
}
