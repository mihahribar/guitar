import { memo } from 'react';
import Kbd from '@/shared/components/Kbd';
import ToggleSwitch from '@/shared/components/ToggleSwitch';
import { ALL_TONES, ROOT_COLOR, ROOTS, TONE_COLOR, TONES } from '../constants';
import { rootForPitch, rootName, spellNote } from '../utils/notes';

interface NotesNavigationProps {
  rootPc: number;
  tones: number[];
  intervalLabels: boolean;
  onRootChange: (rootPc: number) => void;
  onPreviousRoot: () => void;
  onNextRoot: () => void;
  onToggleTone: (tone: number) => void;
  onSoloTone: (tone: number) => void;
  onToggleAllTones: () => void;
  onToggleLabels: () => void;
}

const navButtonClass =
  'p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-300 transition-colors focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-500 focus:outline-none cursor-pointer';

const toneButtonClass =
  'relative w-11 h-11 rounded-md text-white text-xs font-bold transition-all duration-200 focus:ring-2 focus:ring-offset-2 focus:outline-none cursor-pointer';

function NotesNavigation({
  rootPc,
  tones,
  intervalLabels,
  onRootChange,
  onPreviousRoot,
  onNextRoot,
  onToggleTone,
  onSoloTone,
  onToggleAllTones,
  onToggleLabels,
}: NotesNavigationProps) {
  const root = rootForPitch(rootPc);
  const allSelected = tones.length === ALL_TONES.length;
  const isLastSelected = (tone: number) => tones.length === 1 && tones[0] === tone;

  return (
    <div className="bg-white dark:bg-gray-900 mb-6">
      <div className="flex flex-col gap-6">
        {/* Root and label mode */}
        <div className="flex flex-wrap items-center justify-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-gray-600 dark:text-gray-400">Root</span>
            <div className="flex items-center gap-2">
              <button
                onClick={onPreviousRoot}
                className={navButtonClass}
                aria-label="Move the root down a semitone"
                title="Move the root down a semitone (←)"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              <div className="relative">
                <select
                  value={rootPc}
                  onChange={(e) => onRootChange(Number(e.target.value))}
                  className="appearance-none rounded-lg px-4 py-2 pr-8 text-white font-medium focus:ring-2 focus:ring-white focus:ring-opacity-50 focus:outline-none cursor-pointer border-none shadow-md transition-all duration-200"
                  style={{ backgroundColor: ROOT_COLOR }}
                  aria-label="Select root"
                >
                  {ROOTS.map((option) => (
                    <option key={option.pc} value={option.pc} className="bg-gray-800 text-white">
                      {rootName(option)}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <svg
                    className="w-4 h-4 text-white text-opacity-80"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>

              <button
                onClick={onNextRoot}
                className={navButtonClass}
                aria-label="Move the root up a semitone"
                title="Move the root up a semitone (→)"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>
          </div>

          <ToggleSwitch
            label="Interval labels"
            checked={intervalLabels}
            onToggle={onToggleLabels}
            color="indigo"
            ariaLabel={intervalLabels ? 'Label dots with note names' : 'Label dots with intervals'}
          />
        </div>

        {/* Tone selection: any number of tones can be lit at once */}
        <div className="flex flex-col items-center">
          <div
            className="flex flex-wrap justify-center gap-1.5 max-w-xl"
            role="group"
            aria-label="Tone selector"
          >
            {TONES.map((tone) => {
              const isActive = tones.includes(tone.semitones);
              const note = spellNote(root, tone.semitones);
              return (
                <button
                  key={tone.token}
                  onClick={(event) =>
                    event.shiftKey ? onSoloTone(tone.semitones) : onToggleTone(tone.semitones)
                  }
                  className={`${toneButtonClass} ${
                    isActive
                      ? 'scale-110 shadow-lg focus:ring-white ring-2 ring-white ring-opacity-30'
                      : 'opacity-40 hover:opacity-75 focus:ring-gray-400'
                  } ${isLastSelected(tone.semitones) ? 'cursor-default' : ''}`}
                  style={{ backgroundColor: tone.semitones === 0 ? ROOT_COLOR : TONE_COLOR }}
                  aria-pressed={isActive}
                  aria-label={`${tone.label} (${note})`}
                  title={`${tone.label}, ${note} (⇧ for this tone only)`}
                >
                  <div className="leading-none">{tone.label}</div>
                  <div className="absolute bottom-0.5 right-1 text-[9px] leading-none opacity-90 font-mono">
                    {note}
                  </div>
                </button>
              );
            })}

            <button
              onClick={onToggleAllTones}
              className={`${toneButtonClass} ${
                allSelected
                  ? 'bg-indigo-600 dark:bg-indigo-500 scale-110 shadow-lg focus:ring-white ring-2 ring-white ring-opacity-30'
                  : 'bg-gray-400 dark:bg-gray-600 opacity-70 hover:opacity-100 focus:ring-gray-400'
              }`}
              aria-pressed={allSelected}
              aria-label={allSelected ? 'Show the root only' : 'Show every note'}
              title={allSelected ? 'Show the root only (0)' : 'Show every note (0)'}
            >
              All
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-4">
            <span>Tap tones to stack them •</span>
            <Kbd>1-7</Kbd>
            <span>for R, 2 … 7,</span>
            <Kbd>⇧1-7</Kbd>
            <span>for one •</span>
            <span>move the root with</span>
            <Kbd>←→</Kbd>
            <span>• switch labels with</span>
            <Kbd>N</Kbd>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(NotesNavigation);
