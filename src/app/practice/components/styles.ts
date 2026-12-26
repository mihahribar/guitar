import { primaryButtonClass } from '@/systems/find-notes/constants/styles';

/** The one main action of a view */
export const mainButtonClass = `${primaryButtonClass} min-h-11 justify-center`;

/** The action a view is for: larger, and as wide as the screen allows on a phone */
export const startButtonClass =
  'inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-blue-600 px-8 font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:w-auto dark:focus-visible:ring-offset-gray-900';

export const plainButtonClass =
  'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-white px-4 text-sm font-medium text-gray-900 ring-1 ring-gray-900/15 ring-inset transition-colors hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:ring-white/10 dark:hover:bg-gray-700';

export const headingClass =
  '-mx-1.5 rounded px-1.5 text-xl font-medium text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-gray-100';

/** The box around a native checkbox or radio button and its text */
export const choiceClass =
  'flex cursor-pointer rounded-lg border-2 border-gray-200 bg-white transition-colors hover:border-gray-300 has-checked:border-blue-500 has-checked:bg-blue-50 has-focus-visible:ring-2 has-focus-visible:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:hover:border-gray-500 dark:has-checked:border-blue-500 dark:has-checked:bg-blue-900/30';

export const inputClass = 'size-4 shrink-0 cursor-pointer accent-blue-600 focus:outline-none';
