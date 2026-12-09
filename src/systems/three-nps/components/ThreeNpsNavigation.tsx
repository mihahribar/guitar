import { memo } from 'react';
import PatternChips from '@/shared/components/PatternChips';
import Kbd from '@/shared/components/Kbd';
import PillSelect from '@/shared/components/PillSelect';
import { segmentClass } from '@/shared/components/voicing/styles';
import type { StringIndex } from '@/shared/types/core';
import { NOTE_NAMES, ROOT_OPTIONS } from '@/shared/utils/musicTheory';
import { MAJOR_SCALE_STEPS, MODES, STRING_PAIRS } from '../constants';
import type { ModeDegree } from '../types';

interface ThreeNpsNavigationProps {
  root: number;
  lowString: StringIndex;
  degrees: ModeDegree[];
  allStrings: boolean;
  onRootChange: (root: number) => void;
  onStringPairChange: (lowString: StringIndex) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleMode: (degree: ModeDegree) => void;
  onSoloMode: (degree: ModeDegree) => void;
  onToggleAllModes: () => void;
}

function ThreeNpsNavigation({
  root,
  lowString,
  degrees,
  allStrings,
  onRootChange,
  onStringPairChange,
  onPrevious,
  onNext,
  onToggleMode,
  onSoloMode,
  onToggleAllModes,
}: ThreeNpsNavigationProps) {
  const allSelected = degrees.length === MODES.length;

  return (
    <div className="bg-white dark:bg-gray-900 mb-6">
      <div className="flex flex-col gap-6">
        {/* Root and string pair selection */}
        <div className="flex flex-wrap items-start justify-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-gray-600 dark:text-gray-400">Root</span>
            <PillSelect
              value={root}
              options={ROOT_OPTIONS}
              onChange={onRootChange}
              color={MODES[0].color}
              ariaLabel="Select major scale root"
            />
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-gray-600 dark:text-gray-400">Strings</span>
            {allStrings ? (
              <div className="px-4 py-2 rounded-lg bg-orange-500 text-white text-sm font-medium shadow-sm">
                All Strings
              </div>
            ) : (
              <div
                className="flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1"
                role="group"
                aria-label="String pair selector"
              >
                {STRING_PAIRS.map((pair) => (
                  <button
                    type="button"
                    key={pair.low}
                    onClick={() => onStringPairChange(pair.low)}
                    className={segmentClass(pair.low === lowString, 'strings')}
                    aria-pressed={pair.low === lowString}
                    aria-label={`Strings ${pair.label}`}
                  >
                    {pair.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mode selection — any number of modes can be shown at once */}
        <PatternChips
          ariaLabel="Mode selector"
          chips={MODES.map((mode, index) => {
            const startNote = NOTE_NAMES[(root + MAJOR_SCALE_STEPS[index]) % 12];
            return {
              id: mode.name,
              label: mode.short,
              sublabel: startNote,
              color: mode.color,
              active: degrees.includes(index as ModeDegree),
              ariaLabel: `${startNote} ${mode.name}`,
              title: `${startNote} ${mode.name} (${index + 1}, ⇧ for this mode only)`,
            };
          })}
          onToggle={(index) => onToggleMode(index as ModeDegree)}
          onSolo={(index) => onSoloMode(index as ModeDegree)}
          all={{ active: allSelected, onToggle: onToggleAllModes, noun: 'mode' }}
          onPrevious={onPrevious}
          onNext={onNext}
        >
          <span>Tap modes to stack them •</span>
          <Kbd>1-7</Kbd>
          <span>to toggle,</span>
          <Kbd>⇧1-7</Kbd>
          <span>for one •</span>
          <span>walk the neck with</span>
          <Kbd>←→</Kbd>
          {!allStrings && (
            <>
              <span>• change strings with</span>
              <Kbd>↑↓</Kbd>
            </>
          )}
        </PatternChips>
      </div>
    </div>
  );
}

export default memo(ThreeNpsNavigation);
