/**
 * Metronome constants: tempo range, subdivisions, tempo markings and click sounds
 */

import type { RhythmPattern } from '@/shared/types/rhythm';

export * from './help';

export const METRONOME_CONSTANTS = {
  MIN_BPM: 1,
  MAX_BPM: 240,
  DEFAULT_BPM: 120,
  MIN_BEATS: 1,
  MAX_BEATS: 12,
  DEFAULT_BEATS: 4,
  /** Longest timer, 99:59 */
  MAX_TIMER_SECONDS: 99 * 60 + 59,
  DEFAULT_TIMER_SECONDS: 5 * 60,
  /** Taps further apart than this start a new tap tempo */
  TAP_RESET_MS: 2000,
  /** Tap tempo averages the gaps between this many recent taps */
  TAP_HISTORY: 5,
} as const;

/** Pitch and loudness of each click */
export const CLICK_SOUNDS = {
  accent: { frequency: 1600, volume: 0.7 },
  beat: { frequency: 1000, volume: 0.5 },
  subdivision: { frequency: 700, volume: 0.25 },
} as const;

const third = 1 / 3;

/**
 * Ways to split each beat. The ids are part of shared links (`sub=`), so
 * renaming one breaks links already sent.
 */
export const SUBDIVISIONS: RhythmPattern[] = [
  {
    id: 'quarter',
    name: 'Quarter notes',
    category: 'quarter',
    notes: [{ duration: 1, isRest: false }],
  },
  {
    id: 'eighths',
    name: 'Eighth notes',
    category: 'eighths',
    notes: [
      { duration: 0.5, isRest: false },
      { duration: 0.5, isRest: false },
    ],
  },
  {
    id: 'triplets',
    name: 'Triplets',
    category: 'triplets',
    notes: [
      { duration: third, isRest: false },
      { duration: third, isRest: false },
      { duration: third, isRest: false },
    ],
  },
  {
    id: 'sixteenths',
    name: 'Sixteenth notes',
    category: 'sixteenths',
    notes: [
      { duration: 0.25, isRest: false },
      { duration: 0.25, isRest: false },
      { duration: 0.25, isRest: false },
      { duration: 0.25, isRest: false },
    ],
  },
  {
    id: 'eighth-two-sixteenths',
    name: 'Eighth and two sixteenths',
    category: 'sixteenths',
    notes: [
      { duration: 0.5, isRest: false },
      { duration: 0.25, isRest: false },
      { duration: 0.25, isRest: false },
    ],
  },
  {
    id: 'two-sixteenths-eighth',
    name: 'Two sixteenths and eighth',
    category: 'sixteenths',
    notes: [
      { duration: 0.25, isRest: false },
      { duration: 0.25, isRest: false },
      { duration: 0.5, isRest: false },
    ],
  },
  {
    id: 'sixteenth-eighth-sixteenth',
    name: 'Sixteenth, eighth, sixteenth',
    category: 'sixteenths',
    notes: [
      { duration: 0.25, isRest: false },
      { duration: 0.5, isRest: false },
      { duration: 0.25, isRest: false },
    ],
  },
  {
    id: 'dotted-eighth-sixteenth',
    name: 'Dotted eighth and sixteenth',
    category: 'sixteenths',
    notes: [
      { duration: 0.75, isRest: false },
      { duration: 0.25, isRest: false },
    ],
  },
  {
    id: 'sixteenth-dotted-eighth',
    name: 'Sixteenth and dotted eighth',
    category: 'sixteenths',
    notes: [
      { duration: 0.25, isRest: false },
      { duration: 0.75, isRest: false },
    ],
  },
  {
    id: 'offbeat',
    name: 'Offbeat eighths',
    category: 'eighths',
    notes: [
      { duration: 0.5, isRest: true },
      { duration: 0.5, isRest: false },
    ],
  },
  {
    id: 'swing',
    name: 'Swing (triplet with the middle left out)',
    category: 'triplets',
    notes: [
      { duration: third, isRest: false },
      { duration: third, isRest: true },
      { duration: third, isRest: false },
    ],
  },
  {
    id: 'triplet-offbeats',
    name: 'Triplet offbeats (rest on the beat)',
    category: 'triplets',
    notes: [
      { duration: third, isRest: true },
      { duration: third, isRest: false },
      { duration: third, isRest: false },
    ],
  },
];

export const DEFAULT_SUBDIVISION = SUBDIVISIONS[0];

/** Italian tempo markings, each with the fastest BPM it covers */
export const TEMPO_MARKINGS: readonly { name: string; maxBpm: number }[] = [
  { name: 'Larghissimo', maxBpm: 20 },
  { name: 'Grave', maxBpm: 40 },
  { name: 'Lento', maxBpm: 45 },
  { name: 'Largo', maxBpm: 50 },
  { name: 'Adagio', maxBpm: 60 },
  { name: 'Adagietto', maxBpm: 70 },
  { name: 'Andante', maxBpm: 85 },
  { name: 'Moderato', maxBpm: 97 },
  { name: 'Allegretto', maxBpm: 109 },
  { name: 'Allegro', maxBpm: 132 },
  { name: 'Vivace', maxBpm: 140 },
  { name: 'Presto', maxBpm: 177 },
  { name: 'Prestissimo', maxBpm: 240 },
];
