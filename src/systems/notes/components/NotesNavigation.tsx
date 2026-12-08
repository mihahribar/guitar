import { memo } from 'react';
import Kbd from '@/shared/components/Kbd';
import ToggleSwitch from '@/shared/components/ToggleSwitch';
import { ROOT_COLOR, ROOTS } from '../constants';
import { rootName } from '../utils/notes';

interface NotesNavigationProps {
  rootPc: number;
  showAllNotes: boolean;
  onRootChange: (rootPc: number) => void;
  onPreviousRoot: () => void;
  onNextRoot: () => void;
  onToggleAllNotes: () => void;
}

const navButtonClass =
  'p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-300 transition-colors focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-500 focus:outline-none cursor-pointer';

function ArrowIcon({ path }: { path: string }) {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
    </svg>
  );
}

function NotesNavigation({
  rootPc,
  showAllNotes,
  onRootChange,
  onPreviousRoot,
  onNextRoot,
  onToggleAllNotes,
}: NotesNavigationProps) {
  return (
    <div className="bg-white dark:bg-gray-900 mb-6">
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-wrap items-center justify-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-gray-600 dark:text-gray-400">Note</span>
            <div className="flex items-center gap-2">
              <button
                onClick={onPreviousRoot}
                className={navButtonClass}
                aria-label="Move down a semitone"
                title="Move down a semitone (←)"
              >
                <ArrowIcon path="M15 19l-7-7 7-7" />
              </button>

              <div className="relative">
                <select
                  value={rootPc}
                  onChange={(e) => onRootChange(Number(e.target.value))}
                  className="appearance-none rounded-lg px-4 py-2 pr-8 text-white font-medium focus:ring-2 focus:ring-white focus:ring-opacity-50 focus:outline-none cursor-pointer border-none shadow-md transition-all duration-200"
                  style={{ backgroundColor: ROOT_COLOR }}
                  aria-label="Select note"
                >
                  {ROOTS.map((option) => (
                    <option key={option.pc} value={option.pc} className="bg-gray-800 text-white">
                      {rootName(option)}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none text-white text-opacity-80">
                  <ArrowIcon path="M19 9l-7 7-7-7" />
                </div>
              </div>

              <button
                onClick={onNextRoot}
                className={navButtonClass}
                aria-label="Move up a semitone"
                title="Move up a semitone (→)"
              >
                <ArrowIcon path="M9 5l7 7-7 7" />
              </button>
            </div>
          </div>

          <ToggleSwitch
            label="All Notes"
            checked={showAllNotes}
            onToggle={onToggleAllNotes}
            color="blue"
            ariaLabel={
              showAllNotes ? 'Hide note names on fretboard' : 'Show note names on fretboard'
            }
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400">
          <span>Tap any fret to pick its note •</span>
          <Kbd>←→</Kbd>
          <span>to move a semitone •</span>
          <Kbd>N</Kbd>
          <span>for note names</span>
        </div>
      </div>
    </div>
  );
}

export default memo(NotesNavigation);
