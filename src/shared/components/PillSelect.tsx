import { ROOT_COLOR } from './voicing/styles';

interface PillSelectProps<T extends string | number> {
  /** The selected option's value, or undefined to show "—" */
  value: T | undefined;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  /** Visible label above the pill, which also names it; leave out and pass ariaLabel */
  label?: string;
  ariaLabel?: string;
  /** Fill colour, the root red unless given */
  color?: string;
  /** Tailwind fill classes in place of `color`, for a fill that changes in dark mode */
  colorClass?: string;
}

const NONE = '';

/**
 * The coloured dropdown at the top of the pages: a native select in a rounded,
 * shadowed pill with its own white chevron.
 */
export default function PillSelect<T extends string | number>({
  value,
  options,
  onChange,
  label,
  ariaLabel,
  color = ROOT_COLOR,
  colorClass,
}: PillSelectProps<T>) {
  const pill = (
    <span className="relative inline-block">
      <select
        value={value === undefined ? NONE : String(value)}
        onChange={(event) => {
          const option = options.find((o) => String(o.value) === event.target.value);
          if (option) onChange(option.value);
        }}
        className={`appearance-none rounded-lg px-4 py-2 pr-8 text-white font-medium focus:ring-2 focus:ring-white focus:outline-none cursor-pointer border-none shadow-md transition-all duration-200 ${colorClass ?? ''}`}
        style={colorClass ? undefined : { backgroundColor: color }}
        aria-label={ariaLabel}
      >
        {value === undefined && (
          <option value={NONE} className="bg-gray-800 text-white">
            —
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-gray-800 text-white">
            {option.label}
          </option>
        ))}
      </select>
      <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
        <svg
          className="w-4 h-4 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </span>
    </span>
  );

  if (!label) return pill;
  return (
    <label className="flex flex-col items-start gap-2">
      <span className="text-xs text-gray-600 dark:text-gray-400">{label}</span>
      {pill}
    </label>
  );
}
