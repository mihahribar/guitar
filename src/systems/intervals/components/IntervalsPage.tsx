import { useCallback, useMemo } from 'react';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import NeckStepper from '@/shared/components/NeckStepper';
import PatternChips from '@/shared/components/PatternChips';
import PillSelect from '@/shared/components/PillSelect';
import SegmentedSwitch from '@/shared/components/SegmentedSwitch';
import TogglesPanel from '@/shared/components/TogglesPanel';
import InfoDetails, { NoteMark, type LegendRow } from '@/shared/components/InfoDetails';
import { AllNotesSwitch } from '@/shared/components/ViewSwitches';
import { NOTE_NAME_ROW, patternRows } from '@/shared/components/neckLegend';
import { fieldClass, fieldLabelClass, ROOT_COLOR } from '@/shared/components/voicing/styles';
import { useSelectionKeyboard } from '@/shared/hooks/useSelectionKeyboard';
import type { FretNumber, StringIndex } from '@/shared/types/core';
import { accidentals } from '@/shared/utils/accidentals';
import { fretKey } from '@/shared/utils/fretPositions';
import { KEY_NAMES } from '@/shared/utils/keys';
import { buildNeckDots, type PatternNote } from '@/shared/utils/neckDots';
import {
  INTERVAL_NUMBERS,
  intervalLabel,
  intervalName,
  type IntervalQuality,
} from '../constants/intervals';
import { rootPcOf, useIntervalsState } from '../hooks/useIntervalsState';
import { semitonesOf, shapeTargets, shapeWindow } from '../utils/intervals';

/** String names by index, 0 = high e */
const STRING_LABELS = ['high e', 'B', 'G', 'D', 'A', 'low E'];
const STRING_OPTIONS = [5, 4, 3, 2, 1, 0].map((value) => ({
  value,
  label: `${value + 1} · ${STRING_LABELS[value]}`,
}));
const NOTE_OPTIONS = KEY_NAMES.major.map((name, value) => ({ value, label: accidentals(name) }));
const QUALITY_SEGMENTS = [
  { value: 'major' as const, label: 'Major' },
  { value: 'minor' as const, label: 'Minor' },
];
const COLOR_BY_SEMITONES = new Map(
  INTERVAL_NUMBERS.flatMap((n) => [
    [n.semitones.major, n.color],
    [n.semitones.minor, n.color],
  ])
);

/** "major 3rd", "minor 3rd and 5th", "♭3, 5 and ♭7" */
function describeIntervals(semitones: readonly number[]): string {
  if (semitones.length === 1) return intervalName(semitones[0]);
  const labels = semitones.map(intervalLabel);
  return `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}`;
}

/**
 * Root, String and Quality share one row on a phone too. The root's arrows
 * hide there, because the arrows beside the chips do the same.
 */
const controlsRowClass = 'flex flex-wrap items-start gap-x-2 gap-y-4 sm:justify-center sm:gap-6';

/** Digits 2 to 8 toggle the interval with that number */
const DIGIT_KEYS = Object.fromEntries(INTERVAL_NUMBERS.map((n) => [String(n.number), n.number]));

/**
 * Intervals: how two notes look under the hand. One root sits on one string,
 * and every note of the selected intervals within a hand position is drawn
 * around it, below the root too. Moving the root across the G and B strings
 * shows where each shape shifts a fret.
 */
export default function IntervalsPage() {
  const { state, actions } = useIntervalsState();
  const { rootString, rootFret, numbers, quality, showAllNotes, fretCount } = state;
  const rootName = accidentals(KEY_NAMES.major[rootPcOf(state)]);
  const semitones = useMemo(() => semitonesOf(numbers, quality), [numbers, quality]);

  const neck = useMemo(() => {
    const pattern = new Map<string, PatternNote>([
      [fretKey(rootString, rootFret), { colors: [ROOT_COLOR], key: 'R' }],
    ]);
    for (const t of shapeTargets(
      { stringIndex: rootString, fret: rootFret },
      semitones,
      fretCount
    )) {
      pattern.set(fretKey(t.stringIndex, t.fret), {
        colors: [COLOR_BY_SEMITONES.get(t.semitones)!],
        label: intervalLabel(t.semitones),
        description: `${intervalName(t.semitones)}${t.below ? ', below the root' : ''}`,
      });
    }
    return buildNeckDots({ pattern });
  }, [rootString, rootFret, semitones, fretCount]);

  const { setRootSpot } = actions;
  const selectFret = useCallback(
    (s: StringIndex, f: FretNumber) => setRootSpot(s, f),
    [setRootSpot]
  );

  useSelectionKeyboard({
    count: 0,
    onToggle: () => {},
    onSolo: () => {},
    onToggleAll: actions.toggleAllNumbers,
    onPrevious: actions.previousRoot,
    onNext: actions.nextRoot,
    onUp: actions.stringUp,
    onDown: actions.stringDown,
    onToggleWholeNeck: () => {},
    onToggleShowAllNotes: actions.toggleAllNotes,
    letters: {
      ...Object.fromEntries(
        Object.entries(DIGIT_KEYS).map(([digit, n]) => [digit, () => actions.toggleNumber(n)])
      ),
      q: actions.toggleQuality,
    },
  });

  const chips = INTERVAL_NUMBERS.map((n) => {
    const shown = n.semitones[quality];
    return {
      id: String(n.number),
      label: intervalLabel(shown),
      color: n.color,
      active: numbers.includes(n.number),
      ariaLabel: intervalName(shown),
      title: intervalName(shown),
    };
  });

  const [low, high] = shapeWindow(rootFret, fretCount);
  const caption = (
    <span>
      <span
        className="inline-block w-3 h-3 rounded-full mr-1.5 align-middle"
        style={{ backgroundColor: ROOT_COLOR }}
        aria-hidden="true"
      />
      {describeIntervals(semitones)} from {rootName} on the {STRING_LABELS[rootString]} string,
      frets {low}–{high}
    </span>
  );

  const legend: LegendRow[] = [
    {
      key: 'root',
      mark: <NoteMark colors={[ROOT_COLOR]} label="R" ring="key" />,
      name: 'Root',
      text: 'tap any fret to move it',
    },
    ...patternRows(
      'Intervals',
      semitones.map((n) => ({ name: intervalName(n), color: COLOR_BY_SEMITONES.get(n)! }))
    ),
    ...(showAllNotes ? [NOTE_NAME_ROW] : []),
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:p-8">
      <div className="mb-6 flex flex-col gap-4">
        <div className={controlsRowClass}>
          <div className={fieldClass}>
            <span className={fieldLabelClass}>Root</span>
            <NeckStepper
              onDown={actions.previousRoot}
              onUp={actions.nextRoot}
              downLabel="Move the root down a fret"
              upLabel="Move the root up a fret"
              className="gap-2 [&>button]:hidden sm:[&>button]:block"
            >
              <PillSelect
                value={rootPcOf(state)}
                options={NOTE_OPTIONS}
                onChange={actions.setRootPc}
                ariaLabel="Root note"
              />
            </NeckStepper>
          </div>
          <PillSelect
            label="String"
            value={rootString}
            options={STRING_OPTIONS}
            onChange={actions.setRootString}
          />
          <SegmentedSwitch<IntervalQuality>
            label="Quality"
            ariaLabel="Major or minor intervals"
            segments={QUALITY_SEGMENTS}
            value={quality}
            onChange={actions.setQuality}
          />
        </div>

        <PatternChips
          ariaLabel="Intervals"
          chips={chips}
          onToggle={(i) => actions.toggleNumber(INTERVAL_NUMBERS[i].number)}
          onSolo={(i) => actions.soloNumber(INTERVAL_NUMBERS[i].number)}
          all={{
            active: numbers.length === INTERVAL_NUMBERS.length,
            onToggle: actions.toggleAllNumbers,
            noun: 'interval',
          }}
          onPrevious={actions.previousRoot}
          onNext={actions.nextRoot}
        />
      </div>

      <FretboardDisplay
        joined
        neck={neck}
        showNoteNames={showAllNotes}
        onFretSelect={selectFret}
        scrollToFret={rootFret}
        ariaLabel={`Guitar fretboard showing the ${describeIntervals(semitones)} from ${rootName} on the ${STRING_LABELS[rootString]} string${showAllNotes ? ', with note names' : ''}`}
      />

      <TogglesPanel
        switches={<AllNotesSwitch checked={showAllNotes} onToggle={actions.toggleAllNotes} />}
        hint="Tap intervals to stack them, and tap a fret to move the root."
        caption={caption}
        shortcuts={[
          {
            label: 'Intervals',
            shortcuts: [
              { keys: ['click', '2-8'], action: 'stack an interval' },
              { keys: ['⇧ click'], action: 'only that one' },
              { keys: ['0'], action: 'all intervals' },
              { keys: ['Q'], action: 'major or minor' },
            ],
          },
          {
            label: 'Root',
            shortcuts: [
              { keys: ['←', '→'], action: 'move a fret' },
              { keys: ['↑', '↓'], action: 'same note, next string' },
              { keys: ['click'], action: 'move the root to a fret' },
              { keys: ['N'], action: 'note names' },
            ],
          },
        ]}
      >
        <InfoDetails
          legend={legend}
          controls={[
            {
              name: 'Major / Minor',
              text: 'The 2nd, 3rd, 6th and 7th as major or minor intervals. The 4th, 5th and octave stay perfect.',
            },
            { name: 'All Notes', on: showAllNotes, text: 'Every note name.' },
          ]}
          notes={[
            'Every note of the selected intervals within a hand position of the root, below it too.',
            'Move the root across the G and B strings and watch the shapes shift a fret.',
          ]}
        />
      </TogglesPanel>
    </div>
  );
}
