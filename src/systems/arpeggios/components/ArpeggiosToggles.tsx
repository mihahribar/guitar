import { memo } from 'react';
import ToggleSwitch from '@/shared/components/ToggleSwitch';
import { CAGED_SHAPE_DATA, FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import { SEVENTH_QUALITIES } from '@/shared/constants/sevenths';
import type { SeventhQuality } from '@/shared/types/sevenths';
import type { ChordType } from '@/shared/types/core';
import { CHROMATIC_TO_NOTE_NAME } from '@/shared/utils/musicTheory';

interface ArpeggiosTogglesProps {
  root: number;
  quality: SeventhQuality;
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
  const chord = SEVENTH_QUALITIES[quality];
  const chordName = `${CHROMATIC_TO_NOTE_NAME[root]}${chord.short}`;
  const tones = chord.intervals.map(
    (interval, i) => `${chord.toneLabels[i]} ${CHROMATIC_TO_NOTE_NAME[(root + interval) % 12]}`
  );
  const allSelected = shapes.length === FULL_CAGED_SEQUENCE.length;
  const shapesLabel =
    shapes.length === 1
      ? `${shapes[0]} shape`
      : allSelected
        ? 'all shapes'
        : `${shapes.join(', ')} shapes`;

  return (
    <div className="mt-6">
      <section className="mb-4" aria-label="View mode controls">
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <ToggleSwitch
            label="Whole Neck"
            checked={wholeNeck}
            onToggle={onToggleWholeNeck}
            color="indigo"
            ariaLabel={
              wholeNeck
                ? 'Show the selected shapes once, near the current position'
                : 'Show the selected shapes everywhere on the neck'
            }
          />
          <ToggleSwitch
            label="All Notes"
            checked={showAllNotes}
            onToggle={onToggleShowAllNotes}
            color="blue"
            ariaLabel={
              showAllNotes ? 'Hide note names on fretboard' : 'Show note names on fretboard'
            }
          />
        </div>
      </section>

      <div className="text-center text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
        <div className="space-y-1">
          <p className="font-medium">
            {chordName} arpeggio, {shapesLabel}
            {!wholeNeck && fretRange && `, frets ${fretRange[0]}–${fretRange[1]}`}
          </p>
          <p>{tones.join(' • ')}</p>
          <p className="text-xs">
            Every chord tone inside the CAGED shape's box, one fret either side. The box stays put
            when the type changes
          </p>
          <p className="text-xs">
            {wholeNeck
              ? 'Every position of the selected shapes, all the way up the neck'
              : 'One position per selected shape. ←→ walks them along the neck together'}
          </p>
          <p className="text-xs">
            Press 0 for all shapes • ↑↓ for the type • Space for whole neck • N for notes
          </p>
        </div>

        {shapes.length > 1 && (
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
            <ul
              className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs"
              aria-label="Selected shape colours"
            >
              {shapes.map((shape) => (
                <li key={shape} className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-3 h-3 rounded-full"
                    style={{ backgroundColor: CAGED_SHAPE_DATA[shape].color }}
                  />
                  {shape} shape
                </li>
              ))}
            </ul>
            <p className="text-xs mt-1">Split colours: notes shared by the selected shapes</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(ArpeggiosToggles);
