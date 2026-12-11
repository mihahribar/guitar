import { memo } from 'react';
import { AllNotesSwitch, WholeNeckSwitch } from '@/shared/components/ViewSwitches';
import SelectionLegend from '@/shared/components/SelectionLegend';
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
  const tones = chord.intervals.map(
    (interval, i) => `${chord.toneLabels[i]} ${NOTE_NAMES[(root + interval) % 12]}`
  );
  const allSelected = shapes.length === FULL_CAGED_SEQUENCE.length;
  const shapesLabel =
    shapes.length === 1
      ? `${shapes[0]} shape`
      : allSelected
        ? 'all shapes'
        : `${shapes.join(', ')} shapes`;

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
      <div className="space-y-1">
        <p>{tones.join(', ')}</p>
        <p className="text-xs">
          Every chord tone inside the CAGED shape's box, one fret either side. The box stays put
          when the type changes
        </p>
        <p className="text-xs">
          {wholeNeck
            ? 'Every position of the selected shapes, all the way up the neck'
            : 'One position per selected shape. ←→ walks them along the neck together'}
        </p>
      </div>

      <SelectionLegend
        items={shapes.map((shape) => ({
          key: shape,
          color: CAGED_SHAPE_DATA[shape].color,
          label: `${shape} shape`,
        }))}
        ariaLabel="Selected shape colours"
        nouns="shapes"
      />
    </TogglesPanel>
  );
}

export default memo(ArpeggiosToggles);
