import { SCALE_FAMILIES, SCALES } from '@/shared/constants/scales';

/** The PillSelect look, with the scales grouped by family */
const selectClass =
  'w-full sm:w-auto appearance-none rounded-lg h-10 pl-4 pr-9 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium ring-1 ring-inset ring-gray-900/15 dark:ring-white/10 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer border-none transition-colors duration-150';

export default function ScaleSelect({
  value,
  onChange,
  ariaLabel,
}: {
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
}) {
  return (
    <span className="relative block w-full sm:inline-block sm:w-auto">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={selectClass}
        aria-label={ariaLabel}
      >
        {SCALE_FAMILIES.map((family) => (
          <optgroup key={family.id} label={family.name}>
            {SCALES.filter((scale) => scale.family === family.id).map((scale) => (
              <option key={scale.id} value={scale.id}>
                {scale.name}
              </option>
            ))}
          </optgroup>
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
}
