import { memo } from 'react';
import ToolbarToggle from '@/shared/components/ToolbarToggle';
import { AllNotesSwitch, WholeNeckSwitch } from '@/shared/components/ViewSwitches';
import InfoDetails, { NoteMark, type LegendRow } from '@/shared/components/InfoDetails';
import { NOTE_NAME_ROW, patternRows } from '@/shared/components/neckLegend';
import type { StringIndex } from '@/shared/types/core';
import { NOTE_NAMES, STRING_NAMES } from '@/shared/utils/musicTheory';
import { G_B_LOW_STRING, MODES, STRING_PAIRS } from '../constants';
import { modeRoot } from '../utils/threeNps';
import type { ModeDegree } from '../types';
import TogglesPanel from '@/shared/components/TogglesPanel';

interface ThreeNpsTogglesProps {
  root: number;
  lowString: StringIndex;
  degrees: ModeDegree[];
  fretRange?: [number, number];
  wholeNeck: boolean;
  allStrings: boolean;
  showAllNotes: boolean;
  onToggleWholeNeck: () => void;
  onToggleAllStrings: () => void;
  onToggleShowAllNotes: () => void;
}

function ThreeNpsToggles({
  root,
  lowString,
  degrees,
  fretRange,
  wholeNeck,
  allStrings,
  showAllNotes,
  onToggleWholeNeck,
  onToggleAllStrings,
  onToggleShowAllNotes,
}: ThreeNpsTogglesProps) {
  const rootName = NOTE_NAMES[root];
  const pair = STRING_PAIRS.find((p) => p.low === lowString) ?? STRING_PAIRS[0];
  const stringsLabel = allStrings
    ? 'all strings'
    : `strings ${pair.label} (${STRING_NAMES[pair.low]}–${STRING_NAMES[pair.high]})`;
  const crossesGB = allStrings || lowString === G_B_LOW_STRING;
  const modeRootName = (degree: ModeDegree) => NOTE_NAMES[modeRoot(root, degree)];

  const soloDegree = degrees.length === 1 ? degrees[0] : undefined;
  const allSelected = degrees.length === MODES.length;
  const shapeNoun = allStrings ? 'position' : 'domino';
  const firstColor = MODES[degrees[0]].color;

  const legend: LegendRow[] = [
    soloDegree !== undefined
      ? {
          key: 'root',
          mark: <NoteMark colors={[firstColor]} label="M" ring="key" />,
          name: 'Mode tonic',
          text: `${modeRootName(soloDegree)}, where ${MODES[soloDegree].name} starts`,
        }
      : {
          key: 'root',
          mark: <NoteMark colors={[firstColor]} label="R" ring="key" />,
          name: 'Root',
          text: `${rootName}, the key`,
        },
    {
      key: 'note',
      mark: <NoteMark colors={[firstColor]} />,
      name: 'Scale note',
      text: `of ${rootName} major`,
    },
    {
      key: 'open',
      mark: <NoteMark colors={[firstColor]} label="E" />,
      name: 'Open string',
      text: 'played unfretted, named by its letter',
    },
    ...patternRows(
      degrees.map((degree) => ({
        name: `${modeRootName(degree)} ${MODES[degree].name}`,
        color: MODES[degree].color,
      }))
    ),
    ...(showAllNotes ? [NOTE_NAME_ROW] : []),
  ];

  const notes = [
    allStrings
      ? 'A position is 3 notes on every string, named after the mode it starts on the low E string.'
      : 'A domino is 6 scale notes in a row, 3 on each of two strings.',
    ...(crossesGB
      ? ['G and B are a major third apart, so the upper string shifts up one fret.']
      : []),
  ];

  return (
    <TogglesPanel
      switches={
        <>
          <WholeNeckSwitch checked={wholeNeck} onToggle={onToggleWholeNeck} nouns="modes" />
          <ToolbarToggle
            label="All Strings"
            checked={allStrings}
            onToggle={onToggleAllStrings}
            color="ink"
            ariaLabel={allStrings ? 'Show two strings' : 'Show all strings'}
          />
          <AllNotesSwitch checked={showAllNotes} onToggle={onToggleShowAllNotes} />
        </>
      }
      hint="Tap modes to stack them."
      shortcuts={[
        {
          label: 'Modes',
          shortcuts: [
            { keys: ['click'], action: 'stack a mode' },
            { keys: ['1-7'], action: 'toggle a mode' },
            { keys: ['⇧ click', '⇧1-7'], action: 'only that one' },
            { keys: ['0'], action: 'all modes' },
            { keys: ['←', '→'], action: 'walk the neck' },
          ],
        },
        {
          label: 'Strings and view',
          shortcuts: [
            ...(allStrings ? [] : [{ keys: ['↑', '↓'], action: 'change strings' }]),
            { keys: ['A'], action: 'all strings' },
            { keys: ['Space'], action: 'whole neck' },
            { keys: ['N'], action: 'note names' },
          ],
        },
      ]}
      caption={
        <>
          {soloDegree !== undefined ? (
            <span>
              <span
                className="inline-block w-3 h-3 rounded-full mr-1.5 align-middle"
                style={{ backgroundColor: MODES[soloDegree].color }}
                aria-hidden="true"
              />
              {modeRootName(soloDegree)} {MODES[soloDegree].name}, {stringsLabel}
            </span>
          ) : (
            <span>
              {allSelected ? 'All modes' : `${degrees.length} modes`} of {rootName} major,{' '}
              {stringsLabel}
            </span>
          )}
          {!wholeNeck && fretRange && `, frets ${fretRange[0]}–${fretRange[1]}`}
        </>
      }
    >
      <InfoDetails
        legend={legend}
        notes={notes}
        controls={[
          {
            name: 'Whole Neck',
            on: wholeNeck,
            text: `Every ${shapeNoun} of the selected modes, up the neck.`,
          },
          { name: 'All Strings', on: allStrings, text: 'Full positions, not dominoes.' },
          { name: 'All Notes', on: showAllNotes, text: 'Every note name.' },
        ]}
      />
    </TogglesPanel>
  );
}

export default memo(ThreeNpsToggles);
