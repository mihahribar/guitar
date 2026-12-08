/**
 * The chord types the finder can name, simplest first
 *
 * Table order is the last ranking key: when two readings tie on bass and
 * omissions, the earlier type wins. Each type maps the semitones above its
 * root to the role printed under the string, so one pitch gets different
 * labels in different chords (9 semitones is `6` in C6, `13` in C13 and
 * `bb7` in Cdim7).
 */

export interface ChordType {
  /** Written after the root, e.g. `m7b5` in Bm7b5; empty for a major triad */
  suffix: string;
  /** Semitones above the root and the role each one plays */
  tones: Readonly<Record<number, string>>;
  /** Semitones that may be missing from a voicing; every other tone must sound */
  optional: readonly number[];
}

/** An unaltered fifth may always drop, which is how most guitar voicings of extended chords work */
const FIFTH = 7;

const MAJOR = { 0: 'R', 4: '3', 7: '5' };
const MINOR = { 0: 'R', 3: 'b3', 7: '5' };

export const CHORD_TYPES: readonly ChordType[] = [
  { suffix: '', tones: MAJOR, optional: [FIFTH] },
  { suffix: 'm', tones: MINOR, optional: [FIFTH] },
  { suffix: 'sus2', tones: { 0: 'R', 2: '2', 7: '5' }, optional: [FIFTH] },
  { suffix: 'sus4', tones: { 0: 'R', 5: '4', 7: '5' }, optional: [FIFTH] },
  { suffix: 'dim', tones: { 0: 'R', 3: 'b3', 6: 'b5' }, optional: [] },
  { suffix: 'aug', tones: { 0: 'R', 4: '3', 8: '#5' }, optional: [] },
  { suffix: '6', tones: { ...MAJOR, 9: '6' }, optional: [FIFTH] },
  { suffix: 'm6', tones: { ...MINOR, 9: '6' }, optional: [FIFTH] },
  { suffix: '7', tones: { ...MAJOR, 10: 'b7' }, optional: [FIFTH] },
  { suffix: 'maj7', tones: { ...MAJOR, 11: '7' }, optional: [FIFTH] },
  { suffix: 'm7', tones: { ...MINOR, 10: 'b7' }, optional: [FIFTH] },
  { suffix: '7sus4', tones: { 0: 'R', 5: '4', 7: '5', 10: 'b7' }, optional: [FIFTH] },
  { suffix: 'm7b5', tones: { 0: 'R', 3: 'b3', 6: 'b5', 10: 'b7' }, optional: [] },
  { suffix: 'dim7', tones: { 0: 'R', 3: 'b3', 6: 'b5', 9: 'bb7' }, optional: [] },
  { suffix: 'm(maj7)', tones: { ...MINOR, 11: '7' }, optional: [FIFTH] },
  { suffix: 'add9', tones: { ...MAJOR, 2: '9' }, optional: [FIFTH] },
  { suffix: 'm(add9)', tones: { ...MINOR, 2: '9' }, optional: [FIFTH] },
  { suffix: '9', tones: { ...MAJOR, 10: 'b7', 2: '9' }, optional: [FIFTH] },
  { suffix: 'maj9', tones: { ...MAJOR, 11: '7', 2: '9' }, optional: [FIFTH] },
  { suffix: 'm9', tones: { ...MINOR, 10: 'b7', 2: '9' }, optional: [FIFTH] },
  // The 11 clashes with the 3rd, so guitar voicings usually drop it and the 11 takes its place
  {
    suffix: '11',
    tones: { ...MAJOR, 10: 'b7', 2: '9', 5: '11' },
    optional: [4, FIFTH, 2],
  },
  {
    suffix: '13',
    tones: { ...MAJOR, 10: 'b7', 2: '9', 5: '11', 9: '13' },
    optional: [FIFTH, 2, 5],
  },
  { suffix: '7b9', tones: { ...MAJOR, 10: 'b7', 1: 'b9' }, optional: [FIFTH] },
  { suffix: '7#9', tones: { ...MAJOR, 10: 'b7', 3: '#9' }, optional: [FIFTH] },
  { suffix: '7#5', tones: { 0: 'R', 4: '3', 8: '#5', 10: 'b7' }, optional: [] },
  { suffix: '7b5', tones: { 0: 'R', 4: '3', 6: 'b5', 10: 'b7' }, optional: [] },
];

/** Role of each semitone above the bass, for notes that name no chord */
export const GENERIC_INTERVAL_LABELS = [
  'R',
  'b2',
  '2',
  'b3',
  '3',
  '4',
  'b5',
  '5',
  'b6',
  '6',
  'b7',
  '7',
] as const;

/** Name of each two-note interval, by semitones above the lower note */
export const INTERVAL_NAMES = [
  'unison',
  'minor 2nd',
  'major 2nd',
  'minor 3rd',
  'major 3rd',
  'perfect 4th',
  'tritone',
  'perfect 5th',
  'minor 6th',
  'major 6th',
  'minor 7th',
  'major 7th',
] as const;
