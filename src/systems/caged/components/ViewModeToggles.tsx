import { memo } from 'react';
import type { ChordQuality, ScaleType } from '../types';
import { BLUE_NOTE, SCALE_DEFINITIONS } from '../constants/scales';
import ToolbarToggle from '@/shared/components/ToolbarToggle';
import { AllNotesSwitch } from '@/shared/components/ViewSwitches';
import TogglesPanel from '@/shared/components/TogglesPanel';
import { toolbarControlClass } from '@/shared/components/voicing/styles';

interface ViewModeTogglesProps {
  /** Name of the chord root as shown, e.g. "F♯" */
  rootName: string;
  chordQuality: ChordQuality;
  /** How many CAGED positions are currently drawn */
  selectedCount: number;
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
  selectedCount,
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
      shortcuts={[
        { keys: ['0', 'Space'], action: 'every position' },
        { keys: ['S'], action: 'pentatonic' },
        { keys: ['M'], action: 'scale' },
        { keys: ['N'], action: 'note names' },
      ]}
      caption={
        <>
          {showAllShapes
            ? 'Every CAGED position'
            : selectedCount === 1
              ? 'One CAGED position'
              : `${selectedCount} CAGED positions`}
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
        {selectedCount > 1 && (
          <p className="text-xs">Notes shared by two positions split their colour</p>
        )}
      </div>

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
