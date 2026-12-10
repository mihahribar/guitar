/**
 * Button classes shared by the pattern pages and Progressions. The controls
 * stay neutral, so the colour on screen belongs to the patterns on the neck.
 */

export const navButtonClass =
  'p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-300 transition-colors focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-500 focus:outline-none cursor-pointer';

/** Fill of the root note on the Notes page, the red of the 3NPS root */
export const ROOT_COLOR = '#FF6B6B';

/** The grey track a segmented switch's buttons sit in */
export const segmentTrackClass = 'flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1';

const segmentButtonClass =
  'px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

/** The selected button: a raised step on the track */
const segmentActiveClass =
  'bg-white text-gray-900 shadow-sm ring-1 ring-gray-900/10 dark:bg-gray-600 dark:text-white dark:shadow-none dark:ring-white/10';

const segmentIdleClass =
  'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100';

/** Classes of one button in a segmented switch */
export function segmentClass(active: boolean): string {
  return `${segmentButtonClass} ${active ? segmentActiveClass : segmentIdleClass}`;
}

/** The current chord in the progression strip, filled in ink */
export const progressionActiveClass = 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900';
