/**
 * Rhythm Game system specific types
 *
 * These types define the rhythm patterns, game state, and actions
 * for the rhythm practice feature.
 */

export type { RhythmNote, RhythmPattern, SubdivisionType } from '@/shared/types/rhythm';
import type { RhythmPattern, SubdivisionType } from '@/shared/types/rhythm';

/**
 * Panel index, 0 for the first beat of the bar
 */
export type PanelIndex = number;

/**
 * Beat index, 0 for the first beat of the bar
 */
export type BeatIndex = number;

/**
 * Main state for the rhythm game
 */
interface RhythmGameState {
  /** One pattern per beat of the bar, MIN_BEATS to MAX_BEATS of them */
  panels: RhythmPattern[];
  /** Panels random change swapped that have not been played yet */
  changedPanels: PanelIndex[];
  /** Whether the beat cycling is active */
  isPlaying: boolean;
  /** Current beat, null when stopped or counting in */
  currentBeat: BeatIndex | null;
  /** Count-in beat, from 1, before the first bar; null otherwise */
  countIn: number | null;
  /** Whether random change mode is enabled */
  randomChangeMode: boolean;
  /** Whether audio playback is enabled */
  playAudio: boolean;
  /** Whether metronome beat click is enabled */
  playMetronome: boolean;
  /** Ids of the patterns Randomize and Random Change pick from */
  randomPool: string[];
}

/**
 * Changes to the random pool: Shift-click solos one pattern, a category
 * heading toggles its whole group
 */
export type RandomPoolAction =
  | { type: 'TOGGLE_PATTERN'; payload: string }
  | { type: 'SOLO_PATTERN'; payload: string }
  | { type: 'TOGGLE_CATEGORY'; payload: SubdivisionType }
  | { type: 'SELECT_ALL' }
  | { type: 'SELECT_NONE' };

/**
 * Actions available for the rhythm game
 */
interface RhythmGameActions {
  /** Toggle play/pause */
  togglePlay: () => void;
  /** Set pattern for a specific panel */
  setPattern: (panelIndex: PanelIndex, pattern: RhythmPattern) => void;
  /** Randomize all panel patterns */
  randomizeAll: () => void;
  /** Add beats to the end of the bar, or remove them from the end with a negative count */
  changeBeatCount: (delta: number) => void;
  /** Toggle random change mode */
  setRandomChangeMode: (enabled: boolean) => void;
  /** Change which patterns Randomize and Random Change pick from */
  updateRandomPool: (action: RandomPoolAction) => void;
  /** Toggle audio playback */
  setPlayAudio: (enabled: boolean) => void;
  /** Toggle metronome playback */
  setPlayMetronome: (enabled: boolean) => void;
  /** Set BPM tempo */
  setBpm: (bpm: number) => void;
}

/**
 * Return type for useRhythmGame hook
 */
export interface UseRhythmGameReturn extends RhythmGameState, RhythmGameActions {
  /** Current BPM from metronome */
  bpm: number;
}

/**
 * Props for rhythm panel component
 */
export interface RhythmPanelProps {
  /** Pattern to display */
  pattern: RhythmPattern;
  /** Whether this panel is the active beat */
  isActive: boolean;
  /** Whether random change just swapped this panel's pattern */
  isChanged: boolean;
  /** Panel index (0-3) */
  panelIndex: PanelIndex;
  /** Click handler for pattern selection */
  onSelectPattern: () => void;
}
