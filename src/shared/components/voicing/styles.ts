/**
 * Button classes and colours shared by the voicing pages (Triads, 7ths) and
 * Progressions. One colour per kind of control, the same on every page:
 * red for the root, orange for the quality (purple for minor, as on CAGED),
 * blue for string sets, emerald for triads or 7ths, cyan for the progression.
 */

export const navButtonClass =
  'p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-300 transition-colors focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-500 focus:outline-none cursor-pointer';

/** Fill of the root and key dropdowns, the red of the 3NPS and Notes root */
export const ROOT_COLOR = '#FF6B6B';

const segmentButtonClass =
  'px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-200 dark:focus:ring-offset-gray-700';

const segmentIdleClass =
  'text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 focus:ring-gray-400';

/** The selected button's fill, by what the switch picks */
const SEGMENT_ACTIVE = {
  quality: 'bg-orange-500 text-white shadow-sm focus:ring-orange-400',
  minor: 'bg-purple-500 text-white shadow-sm focus:ring-purple-400',
  strings: 'bg-blue-600 text-white shadow-sm focus:ring-blue-500',
  chords: 'bg-emerald-600 text-white shadow-sm focus:ring-emerald-500',
  progression: 'bg-cyan-700 text-white shadow-sm focus:ring-cyan-600',
} as const;

export type SegmentAccent = keyof typeof SEGMENT_ACTIVE;

/** Classes of one button in a segmented switch */
export function segmentClass(active: boolean, accent: SegmentAccent): string {
  return `${segmentButtonClass} ${active ? SEGMENT_ACTIVE[accent] : segmentIdleClass}`;
}

/** The current chord in the progression strip, in the progression's cyan */
export const progressionActiveClass = SEGMENT_ACTIVE.progression;
