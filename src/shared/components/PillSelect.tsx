interface PillSelectProps<T extends string | number> {
  /** The selected option's value, or undefined to show "—" */
  value: T | undefined;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  /** Visible label above the pill, which also names it; leave out and pass ariaLabel */
  label?: string;
  ariaLabel?: string;
}

const NONE = '';

/**
 * The dropdown at the top of the pages: a native select on a raised neutral
 * surface with its own chevron.
 */
export default function PillSelect<T extends string | number>({
  value,
  options,
  onChange,
  label,
  ariaLabel,
}: PillSelectProps<T>) {
  const pill = (
    <span className="relative inline-block">
      <select
        value={value === undefined ? NONE : String(value)}
        onChange={(event) => {
          const option = options.find((o) => String(o.value) === event.target.value);
          if (option) onChange(option.value);
        }}
        className="appearance-none rounded-lg h-10 pl-4 pr-9 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium ring-1 ring-inset ring-gray-900/15 dark:ring-white/10 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer border-none transition-colors duration-150"
        aria-label={ariaLabel}
      >
        {value === undefined && <option value={NONE}>—</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
        <svg
          className="w-4 h-4 text-gray-500 dark:text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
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
