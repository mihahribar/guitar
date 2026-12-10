import Kbd from '@/shared/components/Kbd';
import { useHandedness } from '@/shared/hooks/handedness';
import { navButtonClass, progressionActiveClass } from '@/shared/components/voicing/styles';
import type { ProgressionActions } from '../hooks/useProgressionState';
import type { KeyChord } from '../utils/harmony';

const chevron = (d: string) => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
  </svg>
);
const LEFT = 'M15 19l-7-7 7-7';
const RIGHT = 'M9 5l7 7-7 7';

/**
 * Every chord of the progression in order, the one on the fretboard
 * highlighted; tapping a chord shows it. Arrows step through the chords and
 * move the first chord along the neck.
 */
export default function ProgressionStrip({
  chords,
  step,
  actions,
}: {
  chords: readonly KeyChord[];
  step: number;
  actions: ProgressionActions;
}) {
  // The left button moves the first chord left on screen, which is up the neck when left-handed
  const { leftHanded } = useHandedness();
  const down = { onClick: actions.firstPrevious, label: 'Move the first chord down the neck' };
  const up = { onClick: actions.firstNext, label: 'Move the first chord up the neck' };
  const [leftButton, rightButton] = leftHanded ? [up, down] : [down, up];

  if (chords.length === 0) return null;

  return (
    <div className="flex flex-col items-center gap-3 mb-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={actions.previousChord}
          className={navButtonClass}
          aria-label="Previous chord"
          title="Previous chord (←)"
        >
          {chevron(LEFT)}
        </button>
        <ol className="flex flex-wrap justify-center gap-1.5" aria-label="Progression">
          {chords.map((chord, index) => {
            const active = index === step;
            return (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => actions.goToChord(index)}
                  className={`flex flex-col items-center min-w-14 px-3 py-1.5 rounded-md transition-colors cursor-pointer focus:outline-none focus:ring-2 ${
                    active
                      ? progressionActiveClass
                      : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 focus:ring-gray-400'
                  }`}
                  aria-current={active ? 'step' : undefined}
                  aria-label={`Chord ${index + 1}: ${chord.name}, ${chord.numeral}`}
                >
                  <span className="font-medium">{chord.name}</span>
                  <span
                    className={`text-xs ${active ? 'text-cyan-100' : 'text-gray-500 dark:text-gray-400'}`}
                  >
                    {chord.numeral}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          onClick={actions.nextChord}
          className={navButtonClass}
          aria-label="Next chord"
          title="Next chord (→)"
        >
          {chevron(RIGHT)}
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
        <button
          type="button"
          onClick={leftButton.onClick}
          className={navButtonClass}
          aria-label={leftButton.label}
          title={`${leftButton.label} (⇧←)`}
        >
          {chevron(LEFT)}
        </button>
        <span>Move the starting chord</span>
        <button
          type="button"
          onClick={rightButton.onClick}
          className={navButtonClass}
          aria-label={rightButton.label}
          title={`${rightButton.label} (⇧→)`}
        >
          {chevron(RIGHT)}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400">
        <Kbd>←→</Kbd>
        <span>step through the chords •</span>
        <Kbd>⇧←→</Kbd>
        <span>move the starting chord •</span>
        <Kbd>↑↓</Kbd>
        <span>change strings</span>
      </div>
    </div>
  );
}
