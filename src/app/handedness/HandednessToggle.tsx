import { useHandedness } from '@/shared/hooks/handedness';

/** A short neck, nut on the left, or on the right when left-handed */
export function NeckIcon({ leftHanded = false }: { leftHanded?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`w-5 h-5 text-gray-800 dark:text-gray-200 ${leftHanded ? '-scale-x-100' : ''}`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* The nut, three strings and two fret wires */}
      <path strokeLinecap="round" strokeWidth={3} d="M4 5v14" />
      <path strokeLinecap="round" strokeWidth={1.5} d="M4 8h17M4 12h17M4 16h17M11 5v14M17 5v14" />
    </svg>
  );
}

/** Mirrors the neck for a left-handed player; the icon's nut moves to the side it is drawn on */
export default function HandednessToggle() {
  const { leftHanded, toggleHandedness } = useHandedness();

  return (
    <button
      type="button"
      onClick={toggleHandedness}
      className="p-2 sm:px-2.5 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
      aria-label="Left-handed fretboard"
      aria-pressed={leftHanded}
      title={leftHanded ? 'Left-handed: nut on the right' : 'Right-handed: nut on the left'}
    >
      <NeckIcon leftHanded={leftHanded} />
    </button>
  );
}
