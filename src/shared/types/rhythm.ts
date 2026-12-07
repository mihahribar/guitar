/**
 * Rhythm notation types, shared by the rhythm page and the metronome
 */

/** How a beat is divided */
export type SubdivisionType = 'quarter' | 'eighths' | 'sixteenths' | 'triplets';

/** Individual note within a rhythm pattern */
export interface RhythmNote {
  /** Duration as fraction of a beat (e.g., 0.5 for eighth, 0.25 for sixteenth) */
  duration: number;
  /** Whether this is a rest (silence) */
  isRest: boolean;
}

/**
 * Complete rhythm pattern for one beat
 * Note durations must sum to 1.0
 */
export interface RhythmPattern {
  /** Unique identifier for the pattern; part of shared links */
  id: string;
  /** Human-readable name (e.g., "Two Eighths", "1 e & a") */
  name: string;
  /** Array of notes in the pattern */
  notes: RhythmNote[];
  /** How the notation draws the beat */
  category: SubdivisionType;
}
