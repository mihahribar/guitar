import type { ScaleDef } from '@/shared/constants/scales';
import { degreeSemitones, displayDegree, spellScale } from '@/shared/utils/scales';

/** The twelve semitones above the root, as a degree when the scale skips them */
const CHROMATIC = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];

/**
 * The scale's formula and notes on a one-octave strip of 12 semitones from the
 * root, so a gap shows as a gap. It stays neutral beside the coloured neck; the
 * root carries the same dark ring as its M dot on the neck.
 */
export default function FormulaStrip({ root, scale }: { root: number; scale: ScaleDef }) {
  const names = spellScale(root, scale);
  const bySemitone = new Map(
    scale.degrees.map((degree, index) => [degreeSemitones(degree), index])
  );

  return (
    <ol
      className="mx-auto mb-6 grid max-w-3xl grid-cols-12 gap-0.5 sm:gap-1"
      aria-label={`${scale.name} formula: ${scale.degrees.map(displayDegree).join(' ')}`}
    >
      {CHROMATIC.map((fallback, semitone) => {
        const index = bySemitone.get(semitone);
        if (index === undefined) {
          return (
            <li
              key={semitone}
              className="flex h-12 items-center justify-center rounded-md text-xs text-gray-300 ring-1 ring-inset ring-gray-900/5 dark:text-gray-600 dark:ring-white/5"
              aria-hidden="true"
            >
              {displayDegree(fallback)}
            </li>
          );
        }
        const isRoot = index === 0;
        return (
          <li
            key={semitone}
            className={`flex h-12 flex-col items-center justify-center gap-1 rounded-md bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100 ${
              isRoot ? 'ring-2 ring-inset ring-gray-900 dark:ring-gray-100' : ''
            }`}
          >
            <span className="text-sm font-medium leading-none tabular-nums">
              {displayDegree(scale.degrees[index])}
            </span>
            <span className="text-xs leading-none text-gray-600 dark:text-gray-400">
              {names[index]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
