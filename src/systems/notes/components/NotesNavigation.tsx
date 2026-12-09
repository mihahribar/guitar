import { memo } from 'react';
import Kbd from '@/shared/components/Kbd';
import PillSelect from '@/shared/components/PillSelect';
import { ROOTS } from '../constants';
import { rootName } from '../utils/notes';

interface NotesNavigationProps {
  rootPc: number;
  onRootChange: (rootPc: number) => void;
  onPreviousRoot: () => void;
  onNextRoot: () => void;
}

const navButtonClass =
  'p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-300 transition-colors focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-500 focus:outline-none cursor-pointer';

const NOTE_OPTIONS = ROOTS.map((root) => ({ value: root.pc, label: rootName(root) }));

function ArrowIcon({ path }: { path: string }) {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
    </svg>
  );
}

function NotesNavigation({
  rootPc,
  onRootChange,
  onPreviousRoot,
  onNextRoot,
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

              <PillSelect
                value={rootPc}
                options={NOTE_OPTIONS}
                onChange={onRootChange}
                ariaLabel="Select note"
              />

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
