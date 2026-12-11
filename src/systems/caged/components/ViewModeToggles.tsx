import { CAGED_SHAPES_BY_QUALITY, FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import { memo } from 'react';
import type { CAGEDPosition, ChordQuality, ScaleType } from '../types';
import { BLUE_NOTE, SCALE_DEFINITIONS } from '../constants/scales';
import InfoDetails, {
  NoteMark,
  OverlayMark,
  type LegendRow,
} from '@/shared/components/InfoDetails';
import { NOTE_NAME_ROW, patternRows } from '@/shared/components/neckLegend';
import ToolbarToggle from '@/shared/components/ToolbarToggle';
import { AllNotesSwitch } from '@/shared/components/ViewSwitches';
import TogglesPanel from '@/shared/components/TogglesPanel';
import { toolbarControlClass } from '@/shared/components/voicing/styles';

interface ViewModeTogglesProps {
  /** Name of the chord root as shown, e.g. "F♯" */
  rootName: string;
  chordQuality: ChordQuality;
  /** The CAGED positions currently drawn */
  selectedEntries: readonly CAGEDPosition[];
  /** Frets the drawn positions span, left out when every position is drawn */
  fretRange?: [number, number];
  showAllShapes: boolean;
  showPentatonic: boolean;
  /** Blue note added to the pentatonic overlay */
  showBlues: boolean;
  showAllNotes: boolean;
  showScale: boolean;
  selectedScale: ScaleType;
  onToggleShowAllShapes: () => void;
  onToggleShowPentatonic: () => void;
  onToggleShowBlues: () => void;
  onToggleShowAllNotes: () => void;
  onToggleShowScale: () => void;
  onSetScaleType: (scaleType: ScaleType) => void;
}

function ViewModeToggles({
  rootName,
  chordQuality,
  selectedEntries,
  fretRange,
  showAllShapes,
  showPentatonic,
  showBlues,
  showAllNotes,
  showScale,
  selectedScale,
  onToggleShowAllShapes,
  onToggleShowPentatonic,
  onToggleShowBlues,
  onToggleShowAllNotes,
  onToggleShowScale,
  onSetScaleType,
}: ViewModeTogglesProps) {
  const selectedCount = selectedEntries.length;
  const chordName = `${rootName} ${chordQuality}`;
  const shapeColor = (entry: CAGEDPosition) =>
    CAGED_SHAPES_BY_QUALITY[chordQuality][entry.shape].color;
  const solo = selectedCount === 1 ? selectedEntries[0] : undefined;
  const firstColor = selectedEntries.length > 0 ? shapeColor(selectedEntries[0]) : '#9ca3af';
  const scaleName = SCALE_DEFINITIONS[selectedScale].name;

  const legend: LegendRow[] = [
    {
      key: 'root',
      mark: <NoteMark colors={[firstColor]} label="R" ring="key" />,
      name: 'Root',
      text: rootName,
    },
    {
      key: 'tone',
      mark: <NoteMark colors={[firstColor]} />,
      name: 'Chord tone',
      text: `the ${chordQuality === 'minor' ? '♭3rd' : '3rd'} or 5th`,
    },
    {
      key: 'open',
      mark: <NoteMark colors={[firstColor]} label="E" />,
      name: 'Open string',
      text: 'named by its letter',
    },
    ...patternRows(
      'Shapes',
      // Every position repeats the five shapes, so name each shape once
      showAllShapes
        ? FULL_CAGED_SEQUENCE.map((shape) => ({
            name: `${shape} shape`,
            color: CAGED_SHAPES_BY_QUALITY[chordQuality][shape].color,
          }))
        : selectedEntries.map((entry) => ({
            name: `${entry.shape} shape, fret ${entry.basePosition}`,
            color: shapeColor(entry),
          }))
    ),
    ...(showPentatonic
      ? [
          {
            key: 'pent',
            mark: <OverlayMark kind="pent" />,
            name: 'Pentatonic note',
            text: `${chordName} ${showBlues ? 'blues' : 'pentatonic'}`,
          },
          {
            key: 'pent-tone',
            mark: <NoteMark colors={[firstColor]} ring="pent" />,
            name: 'Chord tone',
            text: 'in the pentatonic too',
          },
        ]
      : []),
    ...(showPentatonic && showBlues
      ? [
          {
            key: 'blue',
            mark: <OverlayMark kind="blue" />,
            name: 'Blue note',
            text: BLUE_NOTE[chordQuality].label,
          },
        ]
      : []),
    ...(showScale
      ? [
          {
            key: 'scale',
            mark: <OverlayMark kind="scale" />,
            name: 'Scale note',
            text: `${rootName} ${scaleName}`,
          },
        ]
      : []),
    ...(showAllNotes ? [NOTE_NAME_ROW] : []),
  ];

  return (
    <TogglesPanel
      switches={
        <>
          <ToolbarToggle
            label="Show All Shapes"
            checked={showAllShapes}
            onToggle={onToggleShowAllShapes}
            color="ink"
            ariaLabel={
              showAllShapes ? 'Collapse back to the previous selection' : 'Show all CAGED shapes'
            }
          />
          <ToolbarToggle
            label="Pentatonic Scale"
            checked={showPentatonic}
            onToggle={onToggleShowPentatonic}
            color="green"
            ariaLabel={
              showPentatonic ? 'Hide pentatonic scale overlay' : 'Show pentatonic scale overlay'
            }
          >
            <ToolbarToggle
              label="Blues"
              checked={showBlues}
              onToggle={onToggleShowBlues}
              color="green"
              ariaLabel={showBlues ? 'Hide the blue note' : 'Add the blue note to the pentatonic'}
            />
          </ToolbarToggle>
          <AllNotesSwitch checked={showAllNotes} onToggle={onToggleShowAllNotes} />
          <ToolbarToggle
            label="Scale"
            checked={showScale}
            onToggle={onToggleShowScale}
            color="violet"
            ariaLabel={
              showScale ? 'Hide scale overlay on fretboard' : 'Show scale overlay on fretboard'
            }
          >
            <span className="relative inline-flex">
              <select
                value={selectedScale}
                onChange={(e) => onSetScaleType(e.target.value as ScaleType)}
                className={`${toolbarControlClass} appearance-none cursor-pointer border-none pl-2.5 pr-8`}
                aria-label="Select scale type"
              >
                <optgroup label="Major">
                  {Object.entries(SCALE_DEFINITIONS)
                    .filter(([, def]) => def.category === 'major')
                    .map(([key, def]) => (
                      <option key={key} value={key}>
                        {def.name}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Minor">
                  {Object.entries(SCALE_DEFINITIONS)
                    .filter(([, def]) => def.category === 'minor')
                    .map(([key, def]) => (
                      <option key={key} value={key}>
                        {def.name}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Modes">
                  {Object.entries(SCALE_DEFINITIONS)
                    .filter(([, def]) => def.category === 'mode')
                    .map(([key, def]) => (
                      <option key={key} value={key}>
                        {def.name}
                      </option>
                    ))}
                </optgroup>
              </select>
              <svg
                className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 dark:text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </span>
          </ToolbarToggle>
        </>
      }
      hint="Tap positions to stack them."
      shortcuts={[
        {
          label: 'Positions',
          shortcuts: [
            { keys: ['click'], action: 'stack a position' },
            { keys: ['1-9'], action: 'toggle a position' },
            { keys: ['⇧ click', '⇧1-9'], action: 'only that one' },
            { keys: ['0', 'Space'], action: 'every position' },
            { keys: ['←', '→'], action: 'walk the neck' },
          ],
        },
        {
          label: 'View',
          shortcuts: [
            { keys: ['S'], action: 'pentatonic' },
            { keys: ['M'], action: 'scale' },
            { keys: ['N'], action: 'note names' },
          ],
        },
      ]}
      caption={
        <>
          {solo ? (
            <span>
              <span
                className="inline-block w-3 h-3 rounded-full mr-1.5 align-middle"
                style={{ backgroundColor: shapeColor(solo) }}
                aria-hidden="true"
              />
              {chordName}, {solo.shape} shape
            </span>
          ) : (
            <span>
              {showAllShapes ? 'Every CAGED position' : `${selectedCount} CAGED positions`} of{' '}
              {chordName}
            </span>
          )}
          {!showAllShapes && fretRange && `, frets ${fretRange[0]}–${fretRange[1]}`}
        </>
      }
    >
      <InfoDetails
        legend={legend}
        controls={[
          { name: 'Show All Shapes', on: showAllShapes, text: 'All five shapes.' },
          { name: 'Pentatonic Scale', on: showPentatonic, text: 'Its box, in green.' },
          {
            name: 'Blues',
            on: showBlues,
            text: `Adds ${BLUE_NOTE[chordQuality].label} to the pentatonic.`,
          },
          { name: 'All Notes', on: showAllNotes, text: 'Every note name.' },
          { name: 'Scale', on: showScale, text: `${scaleName}, in purple.` },
        ]}
      />
    </TogglesPanel>
  );
}

export default memo(ViewModeToggles);
