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
}

const chipClass =
  'relative overflow-hidden rounded-md font-semibold transition-[background-color,color,transform] duration-150 active:scale-95 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 cursor-pointer';
/** A selected chip: full colour, ringed in ink a hairline off its edge */
const activeClass =
  'ring-2 ring-gray-900 ring-offset-2 ring-offset-white dark:ring-gray-100 dark:ring-offset-gray-900';
/**
 * Every pattern colour is light enough that dark ink beats white on it
 * (#FF6B6B is 6.3:1 in gray-900 and 2.8:1 in white), in both themes
 */
const activeInkClass = 'text-gray-900';
/** An idle chip: a plain surface with the pattern colour kept as a strip along the top */
const idleClass =
  'bg-white text-gray-600 ring-1 ring-inset ring-gray-900/10 hover:bg-gray-50 hover:text-gray-900 dark:bg-gray-800 dark:text-gray-300 dark:ring-white/10 dark:hover:bg-gray-700 dark:hover:text-gray-100';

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
              className={`${chipClass} w-full ${chipSizeClass} ${
                chip.active ? `${activeClass} ${activeInkClass}` : idleClass
              } ${chip.active && activeCount === 1 ? 'cursor-default' : ''}`}
              style={chip.active ? { backgroundColor: chip.color } : undefined}
              aria-pressed={chip.active}
              aria-label={chip.ariaLabel}
              title={chip.title}
            >
              {!chip.active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ backgroundColor: chip.color }}
                />
              )}
              {chip.sublabel === undefined ? (
                chip.label
              ) : (
                <>
                  <div className="-translate-y-1 leading-none">{chip.label}</div>
                  <div className="absolute bottom-0.5 right-1 text-xs font-normal leading-none font-mono tabular-nums">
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
                  ? `bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 ${activeClass}`
                  : idleClass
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
    </div>
  );
}
