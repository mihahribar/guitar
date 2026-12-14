import { toolbarButtonClass, toolbarStateClass } from '@/shared/components/voicing/styles';

/** The strip above the neck that holds the round: prompt on the left, clock and actions on the right */
export const stripClass =
  'mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-white px-4 py-4 shadow-sm ring-1 ring-gray-900/8 sm:min-h-20 sm:px-5 dark:bg-gray-800 dark:ring-white/8';

export const primaryButtonClass =
  'inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 disabled:opacity-40 disabled:cursor-default dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

export const quietButtonClass = `${toolbarButtonClass} ${toolbarStateClass(false)}`;

/** The note being asked, large, as the strip's headline */
export const promptClass = 'text-3xl font-medium text-gray-900 dark:text-gray-100';

/** The prompt before the round, a placeholder for the note to come */
export const mutedPromptClass = 'text-3xl font-medium text-gray-400 dark:text-gray-500';

/** The line after or under the prompt */
export const subClass = 'text-sm text-gray-600 dark:text-gray-400';

export const clockClass =
  'ml-auto min-w-11 text-right font-mono text-sm tabular-nums text-gray-600 dark:text-gray-400';
