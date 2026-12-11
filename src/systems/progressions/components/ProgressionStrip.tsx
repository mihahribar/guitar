import Kbd from '@/shared/components/Kbd';
import NeckStepper, { Chevron } from '@/shared/components/NeckStepper';
import { navButtonClass, progressionActiveClass } from '@/shared/components/voicing/styles';
import type { ProgressionActions } from '../hooks/useProgressionState';
import type { KeyChord } from '../utils/harmony';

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
          <Chevron direction="left" />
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
                    className={`text-xs ${active ? 'text-gray-300 dark:text-gray-600' : 'text-gray-500 dark:text-gray-400'}`}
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
          <Chevron direction="right" />
        </button>
      </div>

      <NeckStepper
        onDown={actions.firstPrevious}
        onUp={actions.firstNext}
        downLabel="Move the first chord down the neck"
        upLabel="Move the first chord up the neck"
        keyPrefix="⇧"
        className="gap-2 text-xs text-gray-600 dark:text-gray-400"
      >
        <span>Move the starting chord</span>
      </NeckStepper>

      <div className="hidden md:flex flex-wrap items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400">
        <Kbd>←→</Kbd>
        <span>step through the chords ·</span>
        <Kbd>⇧←→</Kbd>
        <span>move the starting chord ·</span>
        <Kbd>↑↓</Kbd>
        <span>change strings ·</span>
        <Kbd>N</Kbd>
        <span>note names</span>
      </div>
    </div>
  );
}
