import { memo } from 'react';
import { AllNotesSwitch, WholeNeckSwitch } from '@/shared/components/ViewSwitches';
import InfoDetails, { NoteMark, type LegendRow } from '@/shared/components/InfoDetails';
import { NOTE_NAME_ROW, patternRows } from '@/shared/components/neckLegend';
import { CAGED_SHAPE_DATA, FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import type { ChordType } from '@/shared/types/core';
import { NOTE_NAMES } from '@/shared/utils/musicTheory';
import { ARPEGGIO_TYPES, arpeggioChordName, type ArpeggioType } from '../constants/types';
import TogglesPanel from '@/shared/components/TogglesPanel';

interface ArpeggiosTogglesProps {
  root: number;
  quality: ArpeggioType;
  shapes: ChordType[];
  fretRange?: [number, number];
  wholeNeck: boolean;
  showAllNotes: boolean;
  onToggleWholeNeck: () => void;
  onToggleShowAllNotes: () => void;
}

function ArpeggiosToggles({
  root,
  quality,
  shapes,
  fretRange,
  wholeNeck,
  showAllNotes,
  onToggleWholeNeck,
  onToggleShowAllNotes,
}: ArpeggiosTogglesProps) {
  const chord = ARPEGGIO_TYPES[quality];
  const chordName = arpeggioChordName(root, quality);
  const allSelected = shapes.length === FULL_CAGED_SEQUENCE.length;
  const shapesLabel =
    shapes.length === 1
      ? `${shapes[0]} shape`
      : allSelected
        ? 'all shapes'
        : `${shapes.join(', ')} shapes`;
  const firstColor = CAGED_SHAPE_DATA[shapes[0]].color;

  const legend: LegendRow[] = [
    ...chord.intervals.map((interval, i) => ({
      key: `tone-${i}`,
      mark: (
        <NoteMark
          colors={[firstColor]}
          label={chord.toneLabels[i]}
          ring={i === 0 ? ('key' as const) : undefined}
        />
      ),
      name: i === 0 ? 'Root' : `The ${chord.toneLabels[i]}`,
      text: NOTE_NAMES[(root + interval) % 12],
    })),
    ...patternRows(
      'Shapes',
      shapes.map((shape) => ({ name: `${shape} shape`, color: CAGED_SHAPE_DATA[shape].color }))
    ),
    ...(showAllNotes ? [NOTE_NAME_ROW] : []),
  ];

  return (
    <TogglesPanel
      switches={
        <>
          <WholeNeckSwitch checked={wholeNeck} onToggle={onToggleWholeNeck} nouns="shapes" />
          <AllNotesSwitch checked={showAllNotes} onToggle={onToggleShowAllNotes} />
        </>
      }
      hint="Tap shapes to stack them."
      shortcuts={[
        {
          label: 'Shapes',
          shortcuts: [
            { keys: ['click'], action: 'stack a shape' },
            { keys: ['1-5'], action: 'toggle a shape' },
            { keys: ['⇧ click', '⇧1-5'], action: 'only that one' },
            { keys: ['0'], action: 'all shapes' },
            { keys: ['←', '→'], action: 'walk the neck' },
          ],
        },
        {
          label: 'Chord and view',
          shortcuts: [
            { keys: ['↑', '↓'], action: 'quality' },
            { keys: ['Space'], action: 'whole neck' },
            { keys: ['N'], action: 'note names' },
          ],
        },
      ]}
      caption={
        <>
          {shapes.length === 1 && (
            <span
              className="inline-block w-3 h-3 rounded-full mr-1.5 align-middle"
              style={{ backgroundColor: CAGED_SHAPE_DATA[shapes[0]].color }}
              aria-hidden="true"
            />
          )}
          {chordName} arpeggio, {shapesLabel}
          {!wholeNeck && fretRange && `, frets ${fretRange[0]}–${fretRange[1]}`}
        </>
      }
    >
      <InfoDetails
        legend={legend}
        notes={[
          "Every chord tone inside the CAGED shape's box, one fret either side. The box stays put when the type changes.",
        ]}
        controls={[
          {
            name: 'Whole Neck',
            on: wholeNeck,
            text: 'Every position of the selected shapes, up the neck.',
          },
          { name: 'All Notes', on: showAllNotes, text: 'Every note name.' },
        ]}
      />
    </TogglesPanel>
  );
}

export default memo(ArpeggiosToggles);
