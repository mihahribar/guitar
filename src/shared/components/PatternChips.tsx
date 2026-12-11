import type { ReactNode } from 'react';
import NeckStepper from './NeckStepper';

interface PatternChip {
  id: string;
  label: string;
  /** Small text in the corner, such as a fret or a starting note */
  sublabel?: string;
  color: string;
  active: boolean;
  ariaLabel: string;
  title: string;
}

interface PatternChipsProps {
  /** Name of the chip group for screen readers */
  ariaLabel: string;
  chips: readonly PatternChip[];
  onToggle: (index: number) => void;
  onSolo: (index: number) => void;
  /** The "All" chip; `noun` names one pattern, as in "Show all modes" */
  all?: { active: boolean; onToggle: () => void; noun: string };
  onPrevious: () => void;
  onNext: () => void;
  /** Size and text classes of a chip from sm up; on a phone a chip fills its grid column */
  chipSizeClass?: string;
  /** The hint line under the chips */
  children?: ReactNode;
}

const chipClass =
  'relative rounded-md text-white font-semibold transition-[opacity,transform] duration-150 active:scale-95 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 cursor-pointer';
/** A selected chip: full colour, ringed in ink a hairline off its edge */
const activeClass =
  'ring-2 ring-gray-900 ring-offset-2 ring-offset-white dark:ring-gray-100 dark:ring-offset-gray-900';
const idleClass = 'opacity-40 hover:opacity-75';

/**
 * The multi-select pattern chips of CAGED, 3NPS, Arpeggios, Triads and 7ths,
 * between the buttons that walk the selection along the neck. A tap toggles a
 * chip and a shift-tap keeps only that one.
 */
export default function PatternChips({
  ariaLabel,
  chips,
  onToggle,
  onSolo,
  all,
  onPrevious,
  onNext,
  chipSizeClass = 'sm:w-11 h-11 text-xs',
  children,
}: PatternChipsProps) {
  const activeCount = chips.filter((chip) => chip.active).length;
  const allNouns = all ? `${all.noun}s` : '';
  // A phone gets one row of up to five chips, or two even rows past that
  const count = chips.length + (all ? 1 : 0);
  const phoneColumns = count <= 5 ? count : Math.ceil(count / 2);

  return (
    <div className="flex flex-col items-center">
      <NeckStepper
        onDown={onPrevious}
        onUp={onNext}
        downLabel="Move selection down the neck"
        upLabel="Move selection up the neck"
        className="w-full gap-3 sm:w-auto"
      >
        <div
          className="grid flex-1 gap-2 sm:flex sm:flex-none sm:flex-wrap sm:justify-center"
          style={{ gridTemplateColumns: `repeat(${phoneColumns}, minmax(0, 1fr))` }}
          role="group"
          aria-label={ariaLabel}
        >
          {chips.map((chip, index) => (
            <button
              type="button"
              key={chip.id}
              onClick={(event) => (event.shiftKey ? onSolo(index) : onToggle(index))}
              className={`${chipClass} w-full ${chipSizeClass} ${chip.active ? activeClass : idleClass} ${
                chip.active && activeCount === 1 ? 'cursor-default' : ''
              }`}
              style={{ backgroundColor: chip.color }}
              aria-pressed={chip.active}
              aria-label={chip.ariaLabel}
              title={chip.title}
            >
              {chip.sublabel === undefined ? (
                chip.label
              ) : (
                <>
                  <div className="leading-none">{chip.label}</div>
                  <div className="absolute bottom-0.5 right-1 text-[11px] leading-none opacity-90 font-mono tabular-nums">
                    {chip.sublabel}
                  </div>
                </>
              )}
            </button>
          ))}

          {all && (
            <button
              type="button"
              onClick={all.onToggle}
              className={`${chipClass} w-full ${chipSizeClass} ${
                all.active
                  ? `bg-gray-900 dark:bg-gray-100 dark:text-gray-900 ${activeClass}`
                  : 'bg-gray-400 dark:bg-gray-600 opacity-70 hover:opacity-100'
              }`}
              aria-pressed={all.active}
              aria-label={all.active ? `Show one ${all.noun} only` : `Show all ${allNouns}`}
              title={all.active ? `Show one ${all.noun} only (0)` : `Show all ${allNouns} (0)`}
            >
              All
            </button>
          )}
        </div>
      </NeckStepper>
      {children && (
        <div className="hidden md:flex flex-wrap items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-4">
          {children}
        </div>
      )}
    </div>
  );
}
