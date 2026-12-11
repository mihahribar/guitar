/**
 * Rhythm Controls Component
 *
 * Control panel with BPM input, Start/Stop, Randomize, and toggle switches.
 */

import React, { useState } from 'react';
import Toolbar from '@/shared/components/Toolbar';
import InfoDetails from '@/shared/components/InfoDetails';
import ShortcutList, { type ShortcutGroup } from '@/shared/components/ShortcutList';
import ToolbarToggle from '@/shared/components/ToolbarToggle';
import { clampBpm, MAX_BPM, MIN_BPM } from '@/shared/utils/tempo';
import { ALL_PATTERNS } from '../constants';

const SHORTCUTS: readonly ShortcutGroup[] = [
  {
    label: 'Playback',
    shortcuts: [
      { keys: ['Space'], action: 'start or stop' },
      { keys: ['R'], action: 'randomize' },
    ],
  },
  {
    label: 'Tempo',
    shortcuts: [
      { keys: ['↑', '↓'], action: 'by 1 BPM' },
      { keys: ['⇧↑', '⇧↓'], action: 'by 10 BPM' },
    ],
  },
];

interface RhythmControlsProps {
  /** Whether the game is currently playing */
  isPlaying: boolean;
  /** Current BPM */
  bpm: number;
  /** Whether random change mode is enabled */
  randomChangeMode: boolean;
  /** How many patterns Randomize and Random Change pick from */
  randomPoolSize: number;
  /** Whether audio playback is enabled */
  playAudio: boolean;
  /** Whether metronome playback is enabled */
  playMetronome: boolean;
  /** Toggle play/pause */
  onTogglePlay: () => void;
  /** Randomize all patterns */
  onRandomizeAll: () => void;
  /** Set random change mode */
  onSetRandomChangeMode: (enabled: boolean) => void;
  /** Open the random pool picker */
  onOpenRandomPool: () => void;
  /** Set audio playback */
  onSetPlayAudio: (enabled: boolean) => void;
  /** Set metronome playback */
  onSetPlayMetronome: (enabled: boolean) => void;
  /** Set BPM */
  onSetBpm: (bpm: number) => void;
}

/**
 * Control panel for the rhythm game
 */
export const RhythmControls: React.FC<RhythmControlsProps> = ({
  isPlaying,
  bpm,
  randomChangeMode,
  randomPoolSize,
  playAudio,
  playMetronome,
  onTogglePlay,
  onRandomizeAll,
  onSetRandomChangeMode,
  onOpenRandomPool,
  onSetPlayAudio,
  onSetPlayMetronome,
  onSetBpm,
}) => {
  // Local state for BPM input to allow typing without immediate clamping
  const [inputValue, setInputValue] = useState(String(bpm));
  const [lastBpm, setLastBpm] = useState(bpm);

  // Sync local state when bpm prop changes (e.g., from external source).
  // Adjusted during render rather than in an effect to avoid a cascading render.
  if (bpm !== lastBpm) {
    setLastBpm(bpm);
    setInputValue(String(bpm));
  }

  const handleBpmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);

    // Apply valid tempos while typing so playback follows the input; partial or
    // out-of-range values wait for blur/Enter, which clamp them
    const value = Number(e.target.value);
    if (Number.isInteger(value) && value >= MIN_BPM && value <= MAX_BPM) {
      onSetBpm(value);
    }
  };

  const applyBpmValue = () => {
    const value = parseInt(inputValue, 10);
    if (!isNaN(value)) {
      // Clamp and apply
      const clampedValue = clampBpm(value);
      onSetBpm(clampedValue);
      setInputValue(String(clampedValue));
    } else {
      // Reset to current bpm if invalid
      setInputValue(String(bpm));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      applyBpmValue();
      (e.target as HTMLInputElement).blur();
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-4">
      {/* Main action buttons */}
      <div className="flex gap-3 items-center">
        {/* BPM input with inline label */}
        <div className="flex items-center rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
          <input
            type="number"
            value={inputValue}
            onChange={handleBpmChange}
            onBlur={applyBpmValue}
            onKeyDown={handleKeyDown}
            min={MIN_BPM}
            max={MAX_BPM}
            className="
              w-16 px-3 py-3
              text-right font-semibold
              bg-transparent
              text-gray-900 dark:text-gray-100
              focus:outline-none
              [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
            "
            aria-label="Tempo in beats per minute"
          />
          <span className="pr-3 text-sm text-gray-500 dark:text-gray-400 font-medium select-none">
            BPM
          </span>
        </div>

        {/* Start/Stop button */}
        <button
          type="button"
          onClick={onTogglePlay}
          className={`
            flex-1 px-6 py-3 rounded-lg
            font-semibold text-white
            transition-colors duration-200
            focus:outline-none focus:ring-2 focus:ring-offset-2
            dark:focus:ring-offset-gray-900
            ${
              isPlaying
                ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
            }
          `}
          aria-label={isPlaying ? 'Stop rhythm practice' : 'Start rhythm practice'}
        >
          <span className="flex items-center justify-center gap-2">
            {isPlaying ? (
              <>
                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
                Stop
              </>
            ) : (
              <>
                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Start
              </>
            )}
          </span>
        </button>

        {/* Randomize, split with a button that picks the patterns it draws from */}
        <div className="flex rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
          <button
            type="button"
            onClick={onRandomizeAll}
            className="
              pl-3 pr-2.5 sm:pl-4 sm:pr-3 py-3 rounded-l-lg
              font-medium
              hover:bg-gray-200 dark:hover:bg-gray-600
              transition-colors duration-200
              focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2
              dark:focus:ring-offset-gray-900
            "
            aria-label="Randomize all patterns"
          >
            <span className="flex items-center gap-2">
              <svg
                aria-hidden="true"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              {/* Icon only on phones, where the label pushes the row off screen */}
              <span className="hidden sm:inline">Randomize</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenRandomPool}
            className="
              relative px-2 rounded-r-lg
              border-l border-gray-300 dark:border-gray-600
              hover:bg-gray-200 dark:hover:bg-gray-600
              transition-colors duration-200
              focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2
              dark:focus:ring-offset-gray-900
            "
            aria-haspopup="dialog"
            aria-label={`Choose patterns to randomize from, ${randomPoolSize} of ${ALL_PATTERNS.length} selected`}
            title="Choose patterns"
          >
            <svg
              aria-hidden="true"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
            {/* Marks a narrowed pool, in amber when nothing is left to pick from */}
            {randomPoolSize < ALL_PATTERNS.length && (
              <span
                className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                  randomPoolSize === 0 ? 'bg-amber-500' : 'bg-blue-500'
                }`}
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>

      {/* Sound options, with how to practise behind the info button */}
      <Toolbar
        label="Sound options"
        details={
          <>
            <InfoDetails
              controls={[
                {
                  name: 'Random Change',
                  on: randomChangeMode,
                  text: 'Swaps one panel for a random pattern every bar.',
                },
                { name: 'Play Notes', on: playAudio, text: 'Plays the notes of each pattern.' },
                { name: 'Play Metronome', on: playMetronome, text: 'Clicks on each beat.' },
              ]}
              notes={['Set the tempo with the BPM input, then press Start.']}
            />
            <ShortcutList groups={SHORTCUTS} />
          </>
        }
      >
        <ToolbarToggle
          label="Random Change"
          checked={randomChangeMode}
          onToggle={() => onSetRandomChangeMode(!randomChangeMode)}
          color="blue"
          ariaLabel="Swap one panel for a random pattern every bar"
        />
        <ToolbarToggle
          label="Play Notes"
          checked={playAudio}
          onToggle={() => onSetPlayAudio(!playAudio)}
          color="blue"
          ariaLabel="Play the notes of each pattern"
        />
        <ToolbarToggle
          label="Play Metronome"
          checked={playMetronome}
          onToggle={() => onSetPlayMetronome(!playMetronome)}
          color="blue"
          ariaLabel="Play a click on each beat"
        />
      </Toolbar>
    </div>
  );
};
