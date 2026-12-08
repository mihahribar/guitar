import type { StringIndex } from './core';
import type { Voicing } from './voicing';

/** Which chord tone is in the bass: 0 = root position, 1 = 1st inversion, 2 = 2nd inversion */
export type Inversion = 0 | 1 | 2;

export type TriadQuality = 'major' | 'minor' | 'diminished' | 'augmented';

export interface TriadQualityInfo {
  name: string;
  short: string;
  /** Semitones above the root for root, third and fifth */
  intervals: readonly [number, number, number];
  /** Labels for root, third and fifth (e.g. R, ♭3, 5) */
  toneLabels: readonly [string, string, string];
}

export interface StringSet {
  /** Thickest string of the set (index 0 = high E); the set is low, low-1, low-2 */
  low: StringIndex;
  label: string;
}

/** One close-voiced triad on three adjacent strings, low string first */
export type Triad = Voicing<Inversion>;
