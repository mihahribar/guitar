import { memo } from 'react';
import Kbd from '@/shared/components/Kbd';
import PillSelect from '@/shared/components/PillSelect';
import { navButtonClass } from '@/shared/components/voicing/styles';
import { useHandedness } from '@/shared/hooks/handedness';
import { accidentals } from '@/shared/utils/accidentals';
import { KEY_NAMES } from '@/shared/utils/keys';

interface NotesNavigationProps {
  rootPc: number;
  onRootChange: (rootPc: number) => void;
  onPreviousRoot: () => void;
  onNextRoot: () => void;
}

// Each note spelled as its major key is: flats for D♭ E♭ A♭ B♭, a sharp only for F♯
const NOTE_OPTIONS = KEY_NAMES.major.map((name, value) => ({ value, label: accidentals(name) }));

function ArrowIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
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
  // The left button moves the dots left on screen, which is up the neck when left-handed
  const { leftHanded } = useHandedness();
  const down = { onClick: onPreviousRoot, label: 'Move down a semitone' };
  const up = { onClick: onNextRoot, label: 'Move up a semitone' };
  const [leftButton, rightButton] = leftHanded ? [up, down] : [down, up];

  return (
    <div className="bg-white dark:bg-gray-900 mb-6">
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-wrap items-center justify-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-gray-600 dark:text-gray-400">Note</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={leftButton.onClick}
                className={navButtonClass}
                aria-label={leftButton.label}
                title={`${leftButton.label} (←)`}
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
                type="button"
                onClick={rightButton.onClick}
                className={navButtonClass}
                aria-label={rightButton.label}
                title={`${rightButton.label} (→)`}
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
