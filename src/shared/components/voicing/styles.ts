/**
 * Button classes shared by the pattern pages and Progressions. The controls
 * stay neutral, so the colour on screen belongs to the patterns on the neck.
 */

export const navButtonClass =
  'p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-300 transition-colors focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-500 focus:outline-none cursor-pointer';

/** Fill of the root note on the Notes page, the red of the 3NPS root */
export const ROOT_COLOR = '#FF6B6B';

const segmentSurfaceClass = 'bg-gray-100 dark:bg-gray-800 rounded-lg p-1';

/** The grey track a segmented switch's buttons sit in, full width on a phone */
export const segmentTrackClass = `flex w-full sm:w-auto ${segmentSurfaceClass}`;

/** A track with too many buttons for one phone row: a grid there, add `grid-cols-*` */
export const segmentGridClass = `grid w-full sm:flex sm:w-auto sm:flex-wrap sm:justify-center ${segmentSurfaceClass}`;

/**
 * The selects and switches at the top of a page. On a phone they form two
 * columns, a select beside the first switch, and a wide field takes a row of
 * its own. From sm up they sit in one centred row.
 */
export const fieldRowClass =
  'grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-4 sm:flex sm:flex-wrap sm:justify-center sm:gap-6';

/** One captioned field in that row */
export const fieldClass = 'flex flex-col items-start gap-2 sm:items-center';

/** A field that takes a whole row on a phone */
export const wideFieldClass = `${fieldClass} col-span-2`;

/** The caption above a field */
export const fieldLabelClass = 'text-xs text-gray-600 dark:text-gray-400';

const segmentButtonClass =
  'flex-1 sm:flex-none px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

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

/** The neck card's fill and shadow, shared by the toolbar that continues it */
export const neckCardClass = 'bg-amber-50 dark:bg-gray-800 shadow-sm';

/** A button in a toolbar under the neck, or under Rhythm's and Metronome's controls */
export const toolbarButtonClass =
  'inline-flex h-8 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

const toolbarIdleClass =
  'text-gray-600 hover:bg-gray-900/5 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-gray-100';

/** A toolbar button on or off: on is the raised step of a segmented switch */
export function toolbarStateClass(on: boolean): string {
  return on ? segmentActiveClass : toolbarIdleClass;
}

/** A select or input beside a toolbar button: the button's height on a raised step */
export const toolbarControlClass =
  'h-8 rounded-lg bg-white text-sm text-gray-900 shadow-sm ring-1 ring-inset ring-gray-900/10 dark:bg-gray-600 dark:text-white dark:shadow-none dark:ring-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';
