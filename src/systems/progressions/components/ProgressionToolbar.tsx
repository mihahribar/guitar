import type { ReactNode } from 'react';
import Kbd from '@/shared/components/Kbd';
import { Chevron } from '@/shared/components/NeckStepper';
import Toolbar from '@/shared/components/Toolbar';
import { AllNotesSwitch } from '@/shared/components/ViewSwitches';
import { toolbarButtonClass, toolbarStateClass } from '@/shared/components/voicing/styles';
import { useHandedness } from '@/shared/hooks/handedness';
import type { ProgressionActions } from '../hooks/useProgressionState';
import type { ProgressionState } from '../utils/progressionState';

const SHORTCUTS = [
  { keys: ['←', '→'], action: 'step through the chords' },
  { keys: ['⇧←', '⇧→'], action: 'move the starting chord' },
  { keys: ['↑', '↓'], action: 'change strings' },
  { keys: ['N'], action: 'note names' },
];

const stepButtonClass = `${toolbarButtonClass} ${toolbarStateClass(false)} w-8 justify-center px-0`;

/**
 * The toolbar joined to the neck: All Notes and the starting chord's position,
 * the caption naming the chord on the neck, and the legend and keyboard keys
 * behind the info button. The left arrow moves the start left on screen, which
 * is up the neck when left-handed.
 */
export default function ProgressionToolbar({
  state,
  actions,
  caption,
  legend,
}: {
  state: ProgressionState;
  actions: ProgressionActions;
  caption: ReactNode;
  /** The dot legend, or nothing while the progression is a draft */
  legend: ReactNode;
}) {
  const { leftHanded } = useHandedness();
  const down = { onClick: actions.firstPrevious, label: 'Move the first chord down the neck' };
  const up = { onClick: actions.firstNext, label: 'Move the first chord up the neck' };
  const [left, right] = leftHanded ? [up, down] : [down, up];

  return (
    <Toolbar
      label="View mode controls"
      joined
      caption={caption}
      details={
        <>
          {legend}
          <ul
            className="hidden md:flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-3 text-xs text-gray-500 dark:text-gray-400"
            aria-label="Keyboard shortcuts"
          >
            {SHORTCUTS.map(({ keys, action }) => (
              <li key={action} className="flex items-center gap-1">
                {keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
                <span className="ml-0.5">{action}</span>
              </li>
            ))}
          </ul>
        </>
      }
    >
      <AllNotesSwitch checked={state.showAllNotes} onToggle={actions.toggleAllNotes} />
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-gray-900/10 dark:bg-white/10" />
      <button
        type="button"
        className={stepButtonClass}
        onClick={left.onClick}
        aria-label={left.label}
        title={`${left.label} (⇧←)`}
      >
        <Chevron direction="left" />
      </button>
      <span className="text-xs text-gray-600 dark:text-gray-400">Start position</span>
      <button
        type="button"
        className={stepButtonClass}
        onClick={right.onClick}
        aria-label={right.label}
        title={`${right.label} (⇧→)`}
      >
        <Chevron direction="right" />
      </button>
    </Toolbar>
  );
}
