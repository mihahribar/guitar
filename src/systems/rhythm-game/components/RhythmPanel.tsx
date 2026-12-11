/**
 * Rhythm Panel Component
 *
 * Displays a single beat panel with music notation.
 * Highlights when the beat is active.
 */

import React from 'react';
import type { RhythmPanelProps } from '../types';
import { getBeatCount, getPatternNameOnBeat } from '../utils/rhythmUtils';
import { NotationDisplay } from '@/shared/components/notation/NotationDisplay';

/**
 * Individual rhythm panel showing one beat's pattern
 */
export const RhythmPanel: React.FC<RhythmPanelProps> = ({
  pattern,
  isActive,
  isChanged,
  panelIndex,
  onSelectPattern,
}) => {
  // Panel beat number (1-indexed for display)
  const beatNumber = panelIndex + 1;
  const name = getPatternNameOnBeat(pattern, beatNumber);
  const count = getBeatCount(pattern, beatNumber);

  return (
    <button
      type="button"
      onClick={onSelectPattern}
      className={`
        relative
        w-full aspect-square
        rounded-xl
        border-2
        transition-colors duration-150
        flex items-center justify-center
        cursor-pointer
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        dark:focus:ring-offset-gray-900
        ${
          isActive
            ? 'bg-blue-100 dark:bg-blue-900 border-blue-500 dark:border-blue-400'
            : isChanged
              ? 'rhythm-panel-changed bg-amber-50 dark:bg-amber-950 border-amber-500 dark:border-amber-400'
              : 'bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'
        }
      `}
      aria-label={`Beat ${beatNumber}: ${name}${isChanged ? ', just changed' : ''}. Click to change pattern.`}
      // Opens the pattern picker. The playing beat is shown, not announced:
      // it changes several times a second
      aria-haspopup="dialog"
      title={name}
    >
      {/* Beat number indicator */}
      <span
        className={`
          absolute top-2 left-2
          text-xs font-semibold
          ${isActive ? 'text-blue-600 dark:text-blue-300' : 'text-gray-400 dark:text-gray-500'}
        `}
      >
        {beatNumber}
      </span>

      {/* Notation display */}
      <div
        className={`
          w-20 h-20 sm:w-24 sm:h-24
          ${isActive ? 'text-blue-700 dark:text-blue-200' : 'text-gray-700 dark:text-gray-300'}
        `}
      >
        <NotationDisplay pattern={pattern} />
      </div>

      {/* How to count the beat out loud; rested syllables are faded, not dropped */}
      <span
        aria-hidden="true"
        className={`
          absolute bottom-2 inset-x-0
          flex justify-center gap-1.5
          text-xs sm:text-sm font-medium
          ${isActive ? 'text-blue-700 dark:text-blue-200' : 'text-gray-600 dark:text-gray-300'}
        `}
      >
        {count.map(({ syllable, played }, index) => (
          <span key={index} className={played ? '' : 'opacity-35'}>
            {syllable}
          </span>
        ))}
      </span>
    </button>
  );
};
