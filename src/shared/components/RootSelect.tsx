/**
 * The coloured root dropdown at the top of the fretboard pages: a native
 * select with its own chevron, filled with the page's root colour.
 */
export default function RootSelect({
  value,
  options,
  color,
  onChange,
  ariaLabel,
}: {
  /** Pitch class of the selected root (0 = C … 11 = B) */
  value: number;
  options: readonly { value: number; label: string }[];
  color: string;
  onChange: (pitchClass: number) => void;
  ariaLabel: string;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="appearance-none rounded-lg px-4 py-2 pr-8 text-white font-medium focus:ring-2 focus:ring-white focus:outline-none cursor-pointer border-none shadow-md transition-all duration-200"
        style={{ backgroundColor: color }}
        aria-label={ariaLabel}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-gray-800 text-white">
            {option.label}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
        <svg
          className="w-4 h-4 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}
