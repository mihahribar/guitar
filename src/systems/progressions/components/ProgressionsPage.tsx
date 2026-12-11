import { accidentals } from '@/shared/utils/accidentals';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import { getNoteNameAtFret, shouldShowNoteName } from '@/shared/utils/musicTheory';
import { useProgressionKeyboard } from '../hooks/useProgressionKeyboard';
import { useProgressionLogic } from '../hooks/useProgressionLogic';
import { useProgressionState } from '../hooks/useProgressionState';
import ProgressionCaption from './ProgressionCaption';
import { KEY_NAMES } from '@/shared/utils/keys';
import ProgressionControls from './ProgressionControls';
import ProgressionEditor from './ProgressionEditor';
import ProgressionToolbar from './ProgressionToolbar';
import { NoteMark } from '@/shared/components/InfoDetails';
import { NOTE_NAME_ROW } from '@/shared/components/neckLegend';

const never = () => false;

/**
 * Chords in a major or minor key, one at a time, coloured by inversion or, for full
 * chords, by CAGED shape. Each chord's voicing is chosen so the fingers move as little
 * as possible.
 */
export default function ProgressionsPage() {
  const { state, actions } = useProgressionState();
  const {
    chords,
    inversions,
    describe,
    current,
    currentChord,
    isDraft,
    shouldShowDot,
    getDotStyle,
    getDotLabel,
    getDotDescription,
    scrollToFret,
  } = useProgressionLogic(state);
  useProgressionKeyboard(actions);

  const keyName = `${accidentals(KEY_NAMES[state.mode][state.key])} ${state.mode}`;
  const showing = currentChord ? `${currentChord.name} (${currentChord.numeral})` : 'no chord';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:p-8">
      <ProgressionControls state={state} actions={actions} />
      <ProgressionEditor state={state} actions={actions} chords={chords} />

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

      <ProgressionToolbar
        state={state}
        actions={actions}
        caption={
          <ProgressionCaption
            keyName={keyName}
            chord={currentChord}
            voicing={current}
            inversions={inversions}
            describe={describe}
          />
        }
        legend={
          isDraft || !currentChord
            ? undefined
            : [
                {
                  key: 'tones',
                  mark: (
                    <NoteMark
                      colors={[inversions[current?.inversion ?? 0].color]}
                      label={currentChord.info.toneLabels[0]}
                    />
                  ),
                  name: currentChord.name,
                  text: `each dot names its chord tone, ${currentChord.info.toneLabels.join(' ')}`,
                },
                ...inversions.map((kind) => ({
                  key: kind.name,
                  mark: <NoteMark colors={[kind.color]} />,
                  name: kind.name,
                })),
                ...(state.showAllNotes ? [NOTE_NAME_ROW] : []),
              ]
        }
      />
    </div>
  );
}
