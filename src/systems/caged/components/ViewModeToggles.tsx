import { memo } from 'react';
import type { ChordQuality, ScaleType } from '../types';
import { BLUE_NOTE, SCALE_DEFINITIONS } from '../constants/scales';
import ToggleSwitch from '@/shared/components/ToggleSwitch';

interface ViewModeTogglesProps {
  /** Name of the chord root, e.g. "F#" */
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
    <div className="mt-6">
      {/* View Mode Toggle Controls */}
      <section className="mb-4" aria-label="View mode controls">
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <ToggleSwitch
            label="Show All Shapes"
            checked={showAllShapes}
            onToggle={onToggleShowAllShapes}
            color="indigo"
            ariaLabel={
              showAllShapes ? 'Collapse back to the previous selection' : 'Show all CAGED shapes'
            }
          />
          <ToggleSwitch
            label="Pentatonic Scale"
            checked={showPentatonic}
            onToggle={onToggleShowPentatonic}
            color="green"
            ariaLabel={
              showPentatonic ? 'Hide pentatonic scale overlay' : 'Show pentatonic scale overlay'
            }
          >
            {/* Segmented pill styled after ChordQualityToggle, at the inline size */}
            <div
              className="flex bg-gray-200 dark:bg-gray-700 rounded-md p-0.5"
              role="group"
              aria-label="Pentatonic or blues scale"
            >
              <button
                onClick={() => showBlues && onToggleShowBlues()}
                className={`px-2 py-1 text-xs font-medium rounded transition-colors duration-200 focus:outline-none focus:ring-2 ${
                  !showBlues
                    ? 'bg-green-600 text-white shadow-sm focus:ring-green-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 focus:ring-gray-400'
                }`}
                aria-pressed={!showBlues}
              >
                Penta
              </button>
              <button
                onClick={() => !showBlues && onToggleShowBlues()}
                className={`px-2 py-1 text-xs font-medium rounded transition-colors duration-200 focus:outline-none focus:ring-2 ${
                  showBlues
                    ? 'bg-blue-600 text-white shadow-sm focus:ring-blue-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 focus:ring-gray-400'
                }`}
                aria-pressed={showBlues}
              >
                Blues
              </button>
            </div>
          </ToggleSwitch>
          <ToggleSwitch
            label="All Notes"
            checked={showAllNotes}
            onToggle={onToggleShowAllNotes}
            color="blue"
            ariaLabel={
              showAllNotes ? 'Hide note names on fretboard' : 'Show note names on fretboard'
            }
          />
          <ToggleSwitch
            label="Scale"
            checked={showScale}
            onToggle={onToggleShowScale}
            color="violet"
            ariaLabel={
              showScale ? 'Hide scale overlay on fretboard' : 'Show scale overlay on fretboard'
            }
          >
            <select
              value={selectedScale}
              onChange={(e) => onSetScaleType(e.target.value as ScaleType)}
              className="text-xs bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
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
          </ToggleSwitch>
        </div>
      </section>

      {/* Status Information */}
      <div className="text-center text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
        <div className="space-y-1">
          <p className="font-medium">
            {showAllShapes ? (
              <span className="text-indigo-600 dark:text-indigo-400">All CAGED Positions Mode</span>
            ) : selectedCount === 1 ? (
              <span>Single Shape Mode</span>
            ) : (
              <span className="text-indigo-600 dark:text-indigo-400">
                {selectedCount} CAGED positions
              </span>
            )}
          </p>
          <p>
            {showAllShapes
              ? `Viewing every CAGED position for ${rootName} ${chordQuality} simultaneously`
              : selectedCount === 1
                ? `Navigate through different ways to play ${rootName} ${chordQuality} using CAGED shapes`
                : `Viewing ${selectedCount} ways to play ${rootName} ${chordQuality} side by side`}
          </p>
          <p className="text-xs">
            {selectedCount > 1
              ? 'Overlapping notes show blended colors'
              : 'Tap positions above to stack them'}{' '}
            • Press Space to show every position{showPentatonic ? ' • Press S for scale' : ''}
            {showAllNotes ? ' • Press N for notes' : ''}
          </p>
        </div>

        {showPentatonic && (
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
            <p className="font-medium text-green-600 dark:text-green-400 text-sm">
              {rootName} {chordQuality === 'major' ? 'Major' : 'Minor'}{' '}
              {showBlues ? 'Blues' : 'Pentatonic'} Scale Active
            </p>
            <p className="text-xs">Green dots: scale notes • Green rings: chord + scale overlap</p>
            {showBlues && (
              <p className="text-xs">
                Blue dots: blue note ({BLUE_NOTE[chordQuality].label}) added to the pentatonic
              </p>
            )}
          </div>
        )}

        {showAllNotes && (
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
            <p className="font-medium text-blue-600 dark:text-blue-400 text-sm">
              Natural Note Names Active
            </p>
            <p className="text-xs">
              Letter labels: natural notes (E,F,G,A,B,C,D) on all fret positions
            </p>
          </div>
        )}

        {showScale && (
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
            <p className="font-medium text-violet-600 dark:text-violet-400 text-sm">
              {rootName} {SCALE_DEFINITIONS[selectedScale].name} Scale Active
            </p>
            <p className="text-xs">
              Purple dots: scale notes • Split colors: chord + scale overlap
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(ViewModeToggles);
