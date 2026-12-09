import type { ReactNode } from 'react';
import { navButtonClass } from './voicing/styles';
import { useHandedness } from '../hooks/handedness';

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
  /** Size and text classes of a chip */
  chipSizeClass?: string;
  /** The hint line under the chips */
  children?: ReactNode;
}

const chipClass =
  'relative rounded-md text-white font-bold transition-all duration-200 focus:ring-2 focus:ring-offset-2 focus:outline-none cursor-pointer';
const activeClass = 'scale-110 shadow-lg focus:ring-white ring-2 ring-white';
const idleClass = 'opacity-40 hover:opacity-75 focus:ring-gray-400';

function Chevron({ d }: { d: string }) {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
    </svg>
  );
}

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
  chipSizeClass = 'w-11 h-11 text-xs',
  children,
}: PatternChipsProps) {
  const activeCount = chips.filter((chip) => chip.active).length;
  const allNouns = all ? `${all.noun}s` : '';

  // The left button moves the pattern left on screen, which is up the neck when left-handed
  const { leftHanded } = useHandedness();
  const down = { onClick: onPrevious, label: 'Move selection down the neck' };
  const up = { onClick: onNext, label: 'Move selection up the neck' };
  const [leftButton, rightButton] = leftHanded ? [up, down] : [down, up];

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={leftButton.onClick}
          className={navButtonClass}
          aria-label={leftButton.label}
          title={`${leftButton.label} (←)`}
        >
          <Chevron d="M15 19l-7-7 7-7" />
        </button>

        <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label={ariaLabel}>
          {chips.map((chip, index) => (
            <button
              type="button"
              key={chip.id}
              onClick={(event) => (event.shiftKey ? onSolo(index) : onToggle(index))}
              className={`${chipClass} ${chipSizeClass} ${chip.active ? activeClass : idleClass} ${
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
                  <div className="absolute bottom-0.5 right-1 text-[9px] leading-none opacity-90 font-mono">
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
              className={`${chipClass} ${chipSizeClass} ${
                all.active
                  ? `bg-indigo-600 dark:bg-indigo-500 ${activeClass}`
                  : 'bg-gray-400 dark:bg-gray-600 opacity-70 hover:opacity-100 focus:ring-gray-400'
              }`}
              aria-pressed={all.active}
              aria-label={all.active ? `Show one ${all.noun} only` : `Show all ${allNouns}`}
              title={all.active ? `Show one ${all.noun} only (0)` : `Show all ${allNouns} (0)`}
            >
              All
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={rightButton.onClick}
          className={navButtonClass}
          aria-label={rightButton.label}
          title={`${rightButton.label} (→)`}
        >
          <Chevron d="M9 5l7 7-7 7" />
        </button>
      </div>
      {children && (
        <div className="flex flex-wrap items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-4">
          {children}
        </div>
      )}
    </div>
  );
}
