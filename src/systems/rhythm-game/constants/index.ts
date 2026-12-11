/**
 * Rhythm Game system constants
 *
 * Centralized constants for the rhythm game feature.
 */

import type { RhythmPattern } from '../types';
import { QUARTER_PATTERNS } from './patterns';

// Re-export pattern definitions
export * from './patterns';

/**
 * Core rhythm game constants
 */
export const RHYTHM_GAME_CONSTANTS = {
  /** Beats in a bar unless a link says otherwise (4/4 time) */
  BEATS_PER_MEASURE: 4,
  /** Fewest beats a bar can have; random change needs one beat of warning */
  MIN_BEATS: 2,
  /** Most beats a bar can have */
  MAX_BEATS: 8,
  /** Beats of warning random change gives before the swapped panel plays */
  RANDOM_CHANGE_LEAD_BEATS: 2,
} as const;

/**
 * Default pattern for new panels (quarter note)
 */
export const DEFAULT_PATTERN: RhythmPattern = QUARTER_PATTERNS[0];

/**
 * Default patterns for initial state: a bar of 4/4, each beat a quarter note
 */
export const DEFAULT_PANELS: RhythmPattern[] = Array(RHYTHM_GAME_CONSTANTS.BEATS_PER_MEASURE).fill(
  DEFAULT_PATTERN
);

/**
 * Category display names for UI
 */
export const CATEGORY_DISPLAY_NAMES = {
  quarter: 'Quarter Notes',
  eighths: 'Eighth Notes',
  sixteenths: 'Sixteenth Notes',
  triplets: 'Triplets',
} as const;

export * from './help';

/**
 * Click sounds of the rhythm page: a note click for each played note and a
 * beat click when the metronome switch is on
 */
export const RHYTHM_CLICKS = {
  /** Frequency of subdivision note click sound in Hz */
  NOTE_CLICK_FREQUENCY: 1000,

  /** Frequency of metronome beat click in Hz */
  METRONOME_CLICK_FREQUENCY: 800,

  /** Duration of subdivision note click sound in seconds */
  NOTE_CLICK_DURATION: 0.01,

  /** Duration of metronome click sound in seconds */
  METRONOME_CLICK_DURATION: 0.02,

  /** Volume level for subdivision note clicks (0.0 to 1.0) */
  NOTE_CLICK_VOLUME: 0.3,

  /** Volume level for metronome clicks (0.0 to 1.0) */
  METRONOME_CLICK_VOLUME: 0.4,
} as const;
