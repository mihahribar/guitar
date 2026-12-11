import { CAGED_SHAPES_BY_QUALITY } from '@/shared/constants/cagedShapes';
import { memo } from 'react';
import type { CAGEDPosition, ChordQuality, ScaleType } from '../types';
import { BLUE_NOTE, SCALE_DEFINITIONS } from '../constants/scales';
import SelectionLegend from '@/shared/components/SelectionLegend';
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
      <div className="space-y-1">
        <p>
          {showAllShapes
            ? `Viewing every CAGED position for ${rootName} ${chordQuality} simultaneously`
            : selectedCount === 1
              ? `Navigate through different ways to play ${rootName} ${chordQuality} using CAGED shapes`
              : `Viewing ${selectedCount} ways to play ${rootName} ${chordQuality} side by side`}
        </p>
      </div>

      <SelectionLegend
        items={selectedEntries.map((entry, i) => ({
          key: i,
          color: shapeColor(entry),
          label: `${entry.shape} shape at fret ${entry.basePosition}`,
        }))}
        ariaLabel="Selected position colours"
        nouns="positions"
      />

      {showPentatonic && (
        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
          <p className="font-medium text-gray-900 dark:text-gray-100">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle bg-green-600 dark:bg-green-500"
              aria-hidden="true"
            />
            {rootName} {chordQuality} {showBlues ? 'blues' : 'pentatonic'}
          </p>
          <p className="text-xs">Green dots are scale notes, green rings are chord tones in it</p>
          {showBlues && (
            <p className="text-xs">
              Blue dots are the blue note ({BLUE_NOTE[chordQuality].label}) added to the pentatonic
            </p>
          )}
        </div>
      )}

      {showAllNotes && (
        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
          <p className="font-medium text-gray-900 dark:text-gray-100">Note names</p>
          <p className="text-xs">The natural notes, E F G A B C D, on every fret</p>
        </div>
      )}

      {showScale && (
        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
          <p className="font-medium text-gray-900 dark:text-gray-100">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle bg-violet-600 dark:bg-violet-500"
              aria-hidden="true"
            />
            {rootName} {SCALE_DEFINITIONS[selectedScale].name}
          </p>
          <p className="text-xs">Purple dots are scale notes, split dots are chord tones in it</p>
        </div>
      )}
    </TogglesPanel>
  );
}

export default memo(ViewModeToggles);
