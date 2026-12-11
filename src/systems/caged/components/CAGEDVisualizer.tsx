import { CAGED_SHAPES_BY_QUALITY } from '@/shared/constants/cagedShapes';
import { useCallback, useMemo } from 'react';
import { useCAGEDLogic } from '../hooks/useCAGEDLogic';
import { useCAGEDSequence } from '../hooks/useCAGEDSequence';
import { useCAGEDState } from '../hooks/useCAGEDState';
import CAGEDNavigation from './CAGEDNavigation';
import ViewModeToggles from './ViewModeToggles';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import SystemHelp from '@/shared/components/SystemHelp';
import { useSelectionKeyboard } from '@/shared/hooks/useSelectionKeyboard';
import { NOTE_NAMES, getNoteAtFret } from '@/shared/utils/musicTheory';
import { CAGED_HELP } from '../constants';
import { BLUE_NOTE } from '../constants/scales';
import {
  isInRanges,
  pentatonicBoxRanges as boxRangesFor,
  scaleKeysInBoxes,
} from '../utils/scaleOverlay';
import { centerFret, fretKey, fretSpan } from '@/shared/utils/fretPositions';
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
 * - useCAGEDLogic: Music theory calculations and fretboard positioning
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
  } = state;

  // Use custom hooks for music theory logic and calculations
  const rootName = NOTE_NAMES[root];
  const cagedSequence = useCAGEDSequence(root);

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

  const {
    getShapesAtPosition,
    createGradientStyle,
    isPentatonicNote,
    isBlueNote,
    isScaleNote,
    getNoteNameAtFret,
    shouldShowNoteName,
  } = useCAGEDLogic(root, chordQuality, selectedEntries, selectedScale);

  // Check if a dot should be shown at this position
  const shouldShowDot = useCallback(
    (stringIndex: number, fretNumber: number) =>
      getShapesAtPosition(stringIndex, fretNumber).length > 0,
    [getShapesAtPosition]
  );

  // Get color/style for a dot at this position. A single shape gets its solid
  // colour; notes shared by several selected shapes are split between them.
  const getDotStyle = useCallback(
    (stringIndex: number, fretNumber: number) =>
      createGradientStyle(getShapesAtPosition(stringIndex, fretNumber)),
    [getShapesAtPosition, createGradientStyle]
  );

  // Check if this is a root note. Any shown note whose pitch class matches the
  // chord root is a root — this marks every octave of the root within a shape
  // (e.g. the C shape carries the root on two strings), not just one.
  const isRootNote = useCallback(
    (stringIndex: number, fretNumber: number) => {
      if (!shouldShowDot(stringIndex, fretNumber)) {
        return false;
      }
      return getNoteAtFret(stringIndex, fretNumber) === root;
    },
    [shouldShowDot, root]
  );

  // Fret window of the pentatonic box belonging to each selected shape. The
  // overlay shows the union, so stacking shapes stacks their boxes too.
  // Null in the full-neck view, where the overlay covers every fret.
  const pentatonicBoxRanges = useMemo(
    () => (showAllShapes ? null : boxRangesFor(selectedEntries, chordQuality)),
    [showAllShapes, selectedEntries, chordQuality]
  );

  // Check if a pentatonic dot should be shown at this position
  const shouldShowPentatonicDot = useCallback(
    (stringIndex: number, fretNumber: number) =>
      isPentatonicNote(stringIndex, fretNumber) && isInRanges(fretNumber, pentatonicBoxRanges),
    [isPentatonicNote, pentatonicBoxRanges]
  );

  // Label for the blue note (♭5 or ♭3), boxed exactly like the pentatonic
  const getBlueNoteLabel = useCallback(
    (stringIndex: number, fretNumber: number) =>
      showPentatonic &&
      showBlues &&
      isBlueNote(stringIndex, fretNumber) &&
      isInRanges(fretNumber, pentatonicBoxRanges)
        ? BLUE_NOTE[chordQuality].label
        : undefined,
    [showPentatonic, showBlues, isBlueNote, pentatonicBoxRanges, chordQuality]
  );

  // The scale dots the selected boxes show, or null in the full-neck view,
  // where the whole map is intended
  const scaleDotKeys = useMemo(
    () => (showAllShapes ? null : scaleKeysInBoxes(selectedEntries, chordQuality, isScaleNote)),
    [showAllShapes, chordQuality, selectedEntries, isScaleNote]
  );

  // Check if a scale dot should be shown at this position
  const shouldShowScaleDot = useCallback(
    (stringIndex: number, fretNumber: number) => {
      if (!isScaleNote(stringIndex, fretNumber)) {
        return false;
      }

      // Full-neck view: all scale notes across the entire fretboard
      if (!scaleDotKeys) {
        return true;
      }

      return scaleDotKeys.has(fretKey(stringIndex, fretNumber));
    },
    [isScaleNote, scaleDotKeys]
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
        showOverlay={showPentatonic}
        showNoteNames={showAllNotes}
        shouldShowDot={shouldShowDot}
        getDotStyle={getDotStyle}
        isKeyNote={isRootNote}
        shouldShowOverlayDot={shouldShowPentatonicDot}
        shouldShowNoteName={shouldShowNoteName}
        getNoteNameAtFret={getNoteNameAtFret}
        showScaleOverlay={showScale}
        shouldShowScaleDot={shouldShowScaleDot}
        ariaLabel={`Guitar fretboard showing ${rootName} ${chordQuality} chord — ${selectionLabel}`}
        scrollToFret={activeCenterFret}
        getAccentLabel={getBlueNoteLabel}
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

      <SystemHelp content={CAGED_HELP} />
    </div>
  );
}
