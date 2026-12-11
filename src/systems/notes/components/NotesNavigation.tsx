import { memo } from 'react';
import { fieldClass, fieldLabelClass, fieldRowClass } from '@/shared/components/voicing/styles';
import Kbd from '@/shared/components/Kbd';
import PillSelect from '@/shared/components/PillSelect';
import NeckStepper from '@/shared/components/NeckStepper';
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

function NotesNavigation({
  rootPc,
  onRootChange,
  onPreviousRoot,
  onNextRoot,
}: NotesNavigationProps) {
  return (
    <div className="bg-white dark:bg-gray-900 mb-6">
      <div className="flex flex-col gap-4">
        <div className={fieldRowClass}>
          <div className={fieldClass}>
            <span className={fieldLabelClass}>Note</span>
            <NeckStepper
              onDown={onPreviousRoot}
              onUp={onNextRoot}
              downLabel="Move down a semitone"
              upLabel="Move up a semitone"
              className="gap-2"
            >
              <PillSelect
                value={rootPc}
                options={NOTE_OPTIONS}
                onChange={onRootChange}
                ariaLabel="Select note"
              />
            </NeckStepper>
          </div>
        </div>

        <div className="hidden md:flex flex-wrap items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400">
          <span>Tap any fret to pick its note ·</span>
          <Kbd>←→</Kbd>
          <span>to move a semitone ·</span>
          <Kbd>N</Kbd>
          <span>for note names</span>
        </div>
      </div>
    </div>
  );
}

export default memo(NotesNavigation);
