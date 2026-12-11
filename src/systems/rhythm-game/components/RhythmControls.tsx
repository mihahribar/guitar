/**
 * Rhythm Controls Component
 *
 * The rhythm page's controls: BPM input, Start/Stop, Randomize, the switches,
 * and the info overlay that names them. `RhythmLayout.tsx` arranges them.
 */

import React, { useState, type ReactNode } from 'react';
import InfoDetails, { type LegendRow } from '@/shared/components/InfoDetails';
import ShortcutList, { type ShortcutGroup } from '@/shared/components/ShortcutList';
import { toolbarButtonClass, toolbarStateClass } from '@/shared/components/voicing/styles';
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

/** Everything the page's controls read and change */
export interface RhythmControlsProps {
  /** Whether the game is currently playing */
  isPlaying: boolean;
  /** Current BPM */
  bpm: number;
  /** Beats in the bar */
  beatCount: number;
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
  /** Add beats to the bar, or remove them with a negative count */
  onChangeBeatCount: (delta: number) => void;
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
 * The tempo as a number field. Valid tempos apply while typing, so playback
 * follows the input; partial or out-of-range values wait for blur or Enter,
 * which clamp them.
 */
export const BpmInput: React.FC<{
  bpm: number;
  onSetBpm: (bpm: number) => void;
  /** Size and type of the field */
  className: string;
}> = ({ bpm, onSetBpm, className }) => {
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
    const value = Number(e.target.value);
    if (Number.isInteger(value) && value >= MIN_BPM && value <= MAX_BPM) {
      onSetBpm(value);
    }
  };

  const applyBpmValue = () => {
    const value = parseInt(inputValue, 10);
    if (!isNaN(value)) {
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
    <input
      type="number"
      value={inputValue}
      onChange={handleBpmChange}
      onBlur={applyBpmValue}
      onKeyDown={handleKeyDown}
      min={MIN_BPM}
      max={MAX_BPM}
      className={`
        ${className}
        bg-transparent tabular-nums
        text-gray-900 dark:text-gray-100
        focus:outline-none
        [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
      `}
      aria-label="Tempo in beats per minute"
    />
  );
};

/** The play triangle or the stop bars */
const PlayIcon: React.FC<{ isPlaying: boolean; className: string }> = ({ isPlaying, className }) =>
  isPlaying ? (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  ) : (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M8 5v14l11-7z" />
    </svg>
  );

/** Start or Stop, blue while stopped and red while playing */
export const StartButton: React.FC<{
  isPlaying: boolean;
  onTogglePlay: () => void;
  className: string;
}> = ({ isPlaying, onTogglePlay, className }) => (
  <button
    type="button"
    onClick={onTogglePlay}
    className={`
      rounded-lg font-semibold text-white
      transition-colors duration-200
      focus:outline-none focus:ring-2 focus:ring-offset-2
      dark:focus:ring-offset-gray-900
      ${
        isPlaying
          ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
          : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
      }
      ${className}
    `}
    aria-label={isPlaying ? 'Stop rhythm practice' : 'Start rhythm practice'}
  >
    <span className="flex items-center justify-center gap-2">
      <PlayIcon isPlaying={isPlaying} className="w-5 h-5" />
      {isPlaying ? 'Stop' : 'Start'}
    </span>
  </button>
);

/** Two curved arrows: Randomize */
const RandomizeIcon = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
    />
  </svg>
);

/** The chevron that opens the patterns Randomize draws from */
const ChevronIcon = () => (
  <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

/** Randomize, split with a button that picks the patterns it draws from */
export const RandomizeButton: React.FC<
  Pick<RhythmControlsProps, 'randomPoolSize' | 'onRandomizeAll' | 'onOpenRandomPool'>
> = ({ randomPoolSize, onRandomizeAll, onOpenRandomPool }) => (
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
      <span className="flex items-center justify-center gap-2">
        <RandomizeIcon />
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
      <ChevronIcon />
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
);

const ICON = 'w-5 h-5';

const iconProps = {
  'aria-hidden': true,
  className: ICON,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  viewBox: '0 0 24 24',
} as const;

/** Two arrows crossing: Random Change swaps a pattern in */
const ShuffleIcon = () => (
  <svg {...iconProps}>
    <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
  </svg>
);

/** An eighth note: Play Notes */
const NoteIcon = () => (
  <svg {...iconProps}>
    <path d="M10 18V4l7 3" />
    <circle cx="7" cy="18" r="3" fill="currentColor" />
  </svg>
);

/** A metronome: Play Metronome */
const MetronomeIcon = () => (
  <svg {...iconProps}>
    <path d="M9 3h6l4 18H5L9 3z" />
    <path d="M12 17l5-9" />
  </svg>
);

/** The three switches, each drawn as its icon, with its name and what it does */
const SWITCHES = [
  {
    name: 'Random Change',
    text: 'Swaps one panel for a random pattern every bar, two beats before it plays.',
    Icon: ShuffleIcon,
    on: (props: RhythmControlsProps) => props.randomChangeMode,
    set: (props: RhythmControlsProps, on: boolean) => props.onSetRandomChangeMode(on),
  },
  {
    name: 'Play Notes',
    text: 'Clicks every note of each pattern, so you hear the rhythm you read.',
    Icon: NoteIcon,
    on: (props: RhythmControlsProps) => props.playAudio,
    set: (props: RhythmControlsProps, on: boolean) => props.onSetPlayAudio(on),
  },
  {
    name: 'Play Metronome',
    text: 'Clicks on each beat, so you hear when you drift.',
    Icon: MetronomeIcon,
    on: (props: RhythmControlsProps) => props.playMetronome,
    set: (props: RhythmControlsProps, on: boolean) => props.onSetPlayMetronome(on),
  },
] as const;

/** A small drawing of a control for the info overlay */
const Mark: React.FC<{ children: ReactNode }> = ({ children }) => (
  <span
    className="flex items-center justify-center text-gray-700 dark:text-gray-200"
    aria-hidden="true"
  >
    {children}
  </span>
);

const BUTTONS: readonly LegendRow[] = [
  {
    key: 'start',
    mark: (
      <span
        className="w-5 h-5 rounded bg-blue-600 flex items-center justify-center"
        aria-hidden="true"
      >
        <PlayIcon isPlaying={false} className="w-3 h-3 text-white" />
      </span>
    ),
    name: 'Start',
    text: 'counts in one bar of clicks, then plays the panels in a loop.',
  },
  {
    key: 'randomize',
    mark: (
      <Mark>
        <RandomizeIcon />
      </Mark>
    ),
    name: 'Randomize',
    text: 'puts a random pattern in every panel.',
  },
  {
    key: 'pool',
    mark: (
      <Mark>
        <ChevronIcon />
      </Mark>
    ),
    name: 'Patterns to randomize',
    text: 'picks the patterns Randomize and Random Change draw from. A dot on it marks a narrowed pick.',
  },
  {
    key: 'beats',
    mark: (
      <Mark>
        <span className="flex flex-col items-center font-serif font-bold text-[10px] leading-[0.9]">
          <span>4</span>
          <span>4</span>
        </span>
      </Mark>
    ),
    name: 'Time signature',
    text: 'the beats in the bar, 2 to 8. Click it to change them.',
  },
  {
    key: 'tempo',
    mark: (
      <Mark>
        <span className="font-serif text-sm">♩</span>
      </Mark>
    ),
    name: 'Tempo mark',
    text: 'the tempo in beats per minute. Click it to change it.',
  },
];

/** What every button and switch does and the keyboard shortcuts, for the info overlay */
export const RhythmInfo: React.FC<RhythmControlsProps> = (props) => (
  <>
    <InfoDetails
      legend={BUTTONS}
      legendTitle="Buttons"
      controls={SWITCHES.map(({ name, text, Icon, on }) => ({
        name,
        text,
        on: on(props),
        mark: (
          <Mark>
            <Icon />
          </Mark>
        ),
      }))}
    />
    <ShortcutList groups={SHORTCUTS} />
  </>
);

/** The three on/off switches as icon buttons, each named in its tooltip */
export const RhythmSwitches: React.FC<RhythmControlsProps> = (props) => (
  <div className="flex items-center gap-0.5 rounded-lg bg-gray-50 dark:bg-gray-800/60 ring-1 ring-gray-900/5 dark:ring-white/5 p-0.5">
    {SWITCHES.map(({ name, Icon, on, set }) => (
      <button
        key={name}
        type="button"
        onClick={() => set(props, !on(props))}
        className={`${toolbarButtonClass} ${toolbarStateClass(on(props))} h-11 w-11 justify-center px-0`}
        aria-pressed={on(props)}
        aria-label={name}
        title={name}
      >
        <Icon />
      </button>
    ))}
  </div>
);
