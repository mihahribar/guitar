/**
 * The handwritten exercises a practice step can open
 *
 * A row names the page, its settings in that page's own link format, and one
 * sentence that says what to play there. `{variant}` in a title or instruction
 * is filled with the variant's label.
 */

import { accidentals } from '@/shared/utils/accidentals';
import type { Exercise, ExerciseVariant } from './types';

/** One variant per key, from space-separated note names such as `C F# Bb` */
const inKeys = (names: string): ExerciseVariant[] =>
  names.split(' ').map((name) => ({ label: accidentals(name), params: { key: name } }));

/** One variant per tempo */
const atTempos = (...tempos: number[]): ExerciseVariant[] =>
  tempos.map((bpm) => ({ label: String(bpm), params: { bpm: String(bpm) } }));

/** Variants that change only the words, for what the page cannot show */
const inWords = (...labels: string[]): ExerciseVariant[] =>
  labels.map((label) => ({ label, params: {} }));

/** Variants that differ in one param, as label and value pairs */
const byParam = (param: string, pairs: Record<string, string>): ExerciseVariant[] =>
  Object.entries(pairs).map(([label, value]) => ({ label, params: { [param]: value } }));

const SIXTEENTH_POOL =
  'four-sixteenths,two-sixteenths-eighth,sixteenth-eighth-sixteenth,eighth-two-sixteenths,dotted-eighth-sixteenth,rest-three-sixteenths';

const WARMUP: readonly Exercise[] = [
  {
    kind: 'warmup',
    type: 'open',
    title: 'Finger walk on the {variant} string',
    instruction:
      'Press Start and play frets 1, 2, 3 and 4 on the {variant} string, a new finger and fret on each click.',
    page: 'metronome',
    params: { bpm: '60' },
    variants: inWords('low E', 'A', 'D', 'G', 'B'),
  },
  {
    kind: 'warmup',
    type: 'open',
    title: 'Open strings at {variant} BPM',
    instruction:
      'Press Start and pick the open strings from thickest to thinnest and back, one string on each click.',
    page: 'metronome',
    params: {},
    variants: atTempos(50, 60, 70),
  },
  {
    kind: 'warmup',
    type: 'open',
    title: 'Two fingers, frets {variant}',
    instruction:
      'Press Start and play frets {variant} on every string, one finger for each fret and one note on each click.',
    page: 'metronome',
    params: { bpm: '55' },
    variants: inWords('1 and 2', '1 and 3', '2 and 4'),
  },
  {
    kind: 'warmup',
    type: 'barre',
    title: 'Finger order {variant}',
    instruction:
      'Press Start and play frets 5 to 8 on every string with fingers in the order {variant}, two notes per beat.',
    page: 'metronome',
    params: { bpm: '80', sub: 'eighths' },
    variants: inWords('1-3-2-4', '1-2-4-3', '1-4-2-3', '2-1-4-3', '4-3-2-1'),
  },
  {
    kind: 'warmup',
    type: 'barre',
    title: 'Hammer-ons to fret {variant}',
    instruction:
      'Press Start, hammer on from fret 5 to fret {variant} and pull off again on every string, two notes per beat.',
    page: 'metronome',
    params: { bpm: '75', sub: 'eighths' },
    variants: inWords('6', '7', '8'),
  },
  {
    kind: 'warmup',
    type: 'barre',
    title: 'Alternate picking at {variant} BPM',
    instruction:
      'Press Start and pick three notes per beat on each open string, always down then up, for one bar each.',
    page: 'metronome',
    params: { sub: 'triplets' },
    variants: atTempos(70, 80, 90),
  },
  {
    kind: 'warmup',
    type: 'shredder',
    title: 'Chromatic run from fret {variant}',
    instruction:
      'Press Start and play four frets in a row on every string from fret {variant}, up and back, four notes per beat.',
    page: 'metronome',
    params: { bpm: '95', sub: 'sixteenths' },
    variants: inWords('1', '5', '9'),
  },
  {
    kind: 'warmup',
    type: 'shredder',
    title: 'String skips, fingers {variant}',
    instruction:
      'Press Start and play fingers {variant} on frets 5 to 8, strings 6, 4, 5, 3, 4, 2, 3, 1, four notes per beat.',
    page: 'metronome',
    params: { bpm: '80', sub: 'sixteenths' },
    variants: inWords('1-2-3-4', '1-3-2-4', '1-4-2-3', '4-2-3-1', '4-3-2-1'),
  },
  {
    kind: 'warmup',
    type: 'shredder',
    title: 'Legato on frets {variant}',
    instruction:
      'Press Start, pick once per string and hammer on the rest of frets {variant}, three notes per beat.',
    page: 'metronome',
    params: { bpm: '105', sub: 'triplets' },
    variants: inWords('5-6-8', '5-7-8', '5-7-9'),
  },
];

const RHYTHM: readonly Exercise[] = [
  {
    kind: 'rhythm',
    type: 'open',
    title: 'Strum the beat at {variant} BPM',
    instruction:
      'Press Start, listen to one bar of clicks, then strum any chord you know down once on every beat.',
    page: 'rhythm',
    params: {},
    variants: atTempos(60, 66, 72),
  },
  {
    kind: 'rhythm',
    type: 'open',
    title: 'Two strums on {variant}',
    instruction:
      'Press Start and strum down on every beat, but down and up on {variant}, where the panel shows two notes.',
    page: 'rhythm',
    params: { bpm: '60' },
    variants: byParam('panels', {
      'beat 4': 'quarter,quarter,quarter,two-eighths',
      'beat 2': 'quarter,two-eighths,quarter,quarter',
      'beats 2 and 4': 'quarter,two-eighths,quarter,two-eighths',
    }),
  },
  {
    kind: 'rhythm',
    type: 'open',
    title: 'Silence on {variant}',
    instruction:
      'Press Start, strum down on every beat, and stop the strings with your hand on {variant}, shown as a rest.',
    page: 'rhythm',
    params: { bpm: '65' },
    variants: byParam('panels', {
      'beat 4': 'quarter,quarter,quarter,quarter-rest',
      'beat 3': 'quarter,quarter,quarter-rest,quarter',
      'beat 2': 'quarter,quarter-rest,quarter,quarter',
    }),
  },
  {
    kind: 'rhythm',
    type: 'barre',
    title: 'Strum pattern: {variant}',
    instruction:
      'Press Start and strum {variant}, one panel per beat, with your hand swinging all the time.',
    page: 'rhythm',
    params: { bpm: '85' },
    variants: byParam('panels', {
      'down, down-up, up, down-up': 'quarter,two-eighths,eighth-rest-eighth,two-eighths',
      'down, down-up, down, down-up': 'quarter,two-eighths,quarter,two-eighths',
      'down, down, up, down-up': 'quarter,quarter,eighth-rest-eighth,two-eighths',
    }),
  },
  {
    kind: 'rhythm',
    type: 'barre',
    title: 'Offbeats at {variant} BPM',
    instruction:
      'Press Start and strum only the up strokes between the clicks, moving your hand down silently on each beat.',
    page: 'rhythm',
    params: {
      panels: 'eighth-rest-eighth,eighth-rest-eighth,eighth-rest-eighth,eighth-rest-eighth',
    },
    variants: atTempos(80, 90, 100),
  },
  {
    kind: 'rhythm',
    type: 'barre',
    title: 'Changing eighths at {variant} BPM',
    instruction:
      'Press Start and strum what the panels show, and watch for the flash, because one beat changes every bar.',
    page: 'rhythm',
    params: {
      panels: 'quarter,two-eighths,quarter,two-eighths',
      pool: 'quarter,two-eighths,eighth-eighth-rest,eighth-rest-eighth',
      random: '1',
    },
    variants: atTempos(70, 80, 90),
  },
  {
    kind: 'rhythm',
    type: 'shredder',
    title: 'Changing sixteenths at {variant} BPM',
    instruction:
      'Press Start and play the panels on muted strings, reading ahead, because one beat changes every bar.',
    page: 'rhythm',
    params: {
      panels: 'four-sixteenths,eighth-two-sixteenths,two-sixteenths-eighth,four-sixteenths',
      pool: SIXTEENTH_POOL,
      random: '1',
    },
    variants: atTempos(85, 95, 105),
  },
  {
    kind: 'rhythm',
    type: 'shredder',
    title: 'Threes and fours at {variant} BPM',
    instruction:
      'Press Start and pick one note, three per beat then four per beat, and keep both groups even.',
    page: 'rhythm',
    params: { panels: 'triplet,four-sixteenths,triplet,four-sixteenths' },
    variants: atTempos(75, 85, 95),
  },
  {
    kind: 'rhythm',
    type: 'shredder',
    title: 'A bar of {variant} beats',
    instruction:
      'Press Start and loop the {variant}-beat bar as a muted riff, with an accent each time beat 1 comes round.',
    page: 'rhythm',
    params: { bpm: '110' },
    variants: byParam('panels', {
      '5': 'two-sixteenths-eighth,two-eighths,eighth-two-sixteenths,two-eighths,eighth-rest-eighth',
      '7': 'eighth-two-sixteenths,two-eighths,eighth-two-sixteenths,two-eighths,quarter,two-eighths,four-sixteenths',
      '3': 'eighth-two-sixteenths,rest-three-sixteenths,dotted-eighth-sixteenth',
    }),
  },
];

const CAGED: readonly Exercise[] = [
  {
    kind: 'caged',
    type: 'open',
    title: 'Open {variant} major',
    instruction:
      'Strum the {variant} major chord shown, then pick its strings one at a time and fix any that buzz.',
    page: 'caged',
    params: {},
    variants: inKeys('C A G E D'),
  },
  {
    kind: 'caged',
    type: 'open',
    title: 'Open {variant} minor',
    instruction:
      'Strum the {variant} minor chord shown, lift your fingers off, and put them all back down at once.',
    page: 'caged',
    params: { q: 'minor' },
    variants: inKeys('E A D'),
  },
  {
    kind: 'caged',
    type: 'open',
    title: 'Every {variant} in the chord',
    instruction:
      'Play each dot marked R or {variant} in this open {variant} major chord, and say {variant} out loud each time.',
    page: 'caged',
    params: {},
    variants: inKeys('G C E D A'),
  },
  {
    kind: 'caged',
    type: 'barre',
    title: '{variant} in two barre shapes',
    instruction:
      'Play {variant} major as the E shape, then as the A shape, and switch until both ring cleanly.',
    page: 'caged',
    params: {},
    variants: [
      { label: 'F', params: { key: 'F', pos: '0,3' } },
      { label: 'G', params: { key: 'G', pos: '1,4' } },
      { label: 'B', params: { key: 'B', pos: '0,2' } },
      { label: 'C', params: { key: 'C', pos: '1,3' } },
      { label: 'D', params: { key: 'D', pos: '2,4' } },
    ],
  },
  {
    kind: 'caged',
    type: 'barre',
    title: '{variant} minor and its pentatonic',
    instruction:
      'Strum the {variant} minor E shape, then play every note shown, from the thickest string to the thinnest and back.',
    page: 'caged',
    params: { q: 'minor', penta: '1' },
    variants: [
      { label: 'A', params: { key: 'A', pos: '2' } },
      { label: 'G', params: { key: 'G', pos: '1' } },
      { label: 'C', params: { key: 'C', pos: '3' } },
      { label: 'B', params: { key: 'B', pos: '2' } },
      { label: 'D', params: { key: 'D', pos: '4' } },
    ],
  },
  {
    kind: 'caged',
    type: 'shredder',
    title: '{variant} major, every shape',
    instruction:
      'Play {variant} major in every shape from the lowest fret to the highest and back, with no gap between shapes.',
    page: 'caged',
    params: { pos: 'all' },
    variants: inKeys('C Eb F# A Db E Ab'),
  },
  {
    kind: 'caged',
    type: 'shredder',
    title: '{variant} minor blues in two shapes',
    instruction:
      'Solo in {variant} minor across the two shapes shown, and end every phrase on a note of the chord.',
    page: 'caged',
    params: { q: 'minor', pos: '1,2', penta: '1', blues: '1' },
    variants: inKeys('F Bb C# F# G#'),
  },
];

const SCALES: readonly Exercise[] = [
  {
    kind: 'scales',
    type: 'open',
    title: '{variant} minor pentatonic, position 1',
    instruction:
      'Play {variant} minor pentatonic one note at a time, from the thickest string to the thinnest and back.',
    page: 'scales',
    params: {},
    variants: inKeys('A G E B C'),
  },
  {
    kind: 'scales',
    type: 'open',
    title: '{variant} major scale by name',
    instruction:
      'Start on the lowest {variant}, play up to the thinnest string and back, and say each note as you play it.',
    page: 'scales',
    params: { scale: 'major', sys: 'caged', pos: 'E', labels: 'notes' },
    variants: inKeys('G A F C'),
  },
  {
    kind: 'scales',
    type: 'barre',
    title: '{variant} minor pentatonic, two positions',
    instruction:
      'Go up {variant} minor pentatonic in position 1, slide into position 2, and come back down through it.',
    page: 'scales',
    params: { pos: '0,1' },
    variants: inKeys('A C G B F#'),
  },
  {
    kind: 'scales',
    type: 'barre',
    title: '{variant} major scale in thirds',
    instruction:
      'Play the {variant} major scale up and back, then again in thirds: M-3, 2-4, 3-5 and so on.',
    page: 'scales',
    params: { scale: 'major', sys: 'caged', pos: 'E' },
    variants: inKeys('G Bb C A D'),
  },
  {
    kind: 'scales',
    type: 'shredder',
    title: '{variant} harmonic minor in fours',
    instruction:
      'Play {variant} harmonic minor through both positions in fours: M-2-♭3-4, 2-♭3-4-5 and so on.',
    page: 'scales',
    params: { scale: 'harmonic-minor', pos: '0,1' },
    variants: inKeys('A E B F# C# G C'),
  },
  {
    kind: 'scales',
    type: 'shredder',
    title: '{variant}, whole neck',
    instruction:
      'Improvise in {variant} over the whole neck, and end each phrase on a dot marked M in a new position.',
    page: 'scales',
    params: { sys: 'caged', pos: 'C,A,G,E,D', neck: '1' },
    variants: [
      { label: 'E♭ Dorian', params: { key: 'Eb', scale: 'dorian' } },
      { label: 'A♭ Lydian', params: { key: 'Ab', scale: 'lydian' } },
      { label: 'E Phrygian dominant', params: { key: 'E', scale: 'phrygian-dominant' } },
      { label: 'B♭ Mixolydian', params: { key: 'Bb', scale: 'mixolydian' } },
      { label: 'C melodic minor', params: { key: 'C', scale: 'melodic-minor' } },
    ],
  },
];

const THREE_NPS: readonly Exercise[] = [
  {
    kind: '3nps',
    type: 'open',
    title: '{variant} major on the thick strings',
    instruction:
      'Play these six notes of {variant} major, three on each of the two thickest strings, up and back slowly.',
    page: '3nps',
    params: {},
    variants: inKeys('D C B A'),
  },
  {
    kind: '3nps',
    type: 'open',
    title: '{variant} major on the thin strings',
    instruction:
      'Play these six notes of {variant} major, three on each of the two thinnest strings, up and back slowly.',
    page: '3nps',
    params: { pair: '2' },
    variants: inKeys('A G F E'),
  },
  {
    kind: '3nps',
    type: 'barre',
    title: '{variant} major on all six strings',
    instruction:
      'Play {variant} major across all six strings and back, picking strictly down and up, three notes per string.',
    page: '3nps',
    params: { strings: 'all' },
    variants: inKeys('G A C B D'),
  },
  {
    kind: '3nps',
    type: 'barre',
    title: '{variant} major, two positions',
    instruction:
      'Go up the Ionian position of {variant} major, slide into Dorian on the thinnest string, and come back down.',
    page: '3nps',
    params: { strings: 'all', modes: 'ionian,dorian' },
    variants: inKeys('A G F# C E'),
  },
  {
    kind: '3nps',
    type: 'shredder',
    title: 'Seven positions of {variant} major',
    instruction:
      'Climb the neck through all seven positions of {variant} major, up one and down the next, without a stop.',
    page: '3nps',
    params: {
      strings: 'all',
      modes: 'ionian,dorian,phrygian,lydian,mixolydian,aeolian,locrian',
      neck: '1',
    },
    variants: inKeys('G Bb E Ab C F# D'),
  },
  {
    kind: '3nps',
    type: 'shredder',
    title: '{variant} in sixes',
    instruction:
      'Play {variant} across all six strings in fast, even groups of six, with an accent on each first note.',
    page: '3nps',
    params: { strings: 'all' },
    // The page's key is the parent major scale of each mode
    variants: [
      { label: 'C♯ Aeolian', params: { key: 'E', modes: 'aeolian' } },
      { label: 'F♯ Phrygian', params: { key: 'D', modes: 'phrygian' } },
      { label: 'B♭ Lydian', params: { key: 'F', modes: 'lydian' } },
      { label: 'E♭ Dorian', params: { key: 'Db', modes: 'dorian' } },
      { label: 'G♯ Locrian', params: { key: 'A', modes: 'locrian' } },
    ],
  },
];

const CHORDS: readonly Exercise[] = [
  {
    kind: 'chords',
    type: 'open',
    title: 'Grab {variant}',
    instruction:
      'Strum the {variant} chord in the box, lift your hand off the neck, and grab it again ten times.',
    page: 'chords',
    params: {},
    variants: byParam('frets', {
      Em: '022000',
      Am: 'x02210',
      D: 'xx0232',
      G: '320003',
      C: 'x32010',
      E: '022100',
      Dm: 'xx0231',
    }),
  },
  {
    kind: 'chords',
    type: 'open',
    title: '{variant}, string by string',
    instruction:
      'Hold the {variant} chord in the box, pick its strings one at a time, then strum it four times.',
    page: 'chords',
    params: {},
    variants: byParam('frets', {
      E7: '020100',
      A7: 'x02020',
      D7: 'xx0212',
      G7: '320001',
      C7: 'x32310',
    }),
  },
  {
    kind: 'chords',
    type: 'barre',
    title: '{variant} barre chord',
    instruction:
      'Squeeze and strum {variant}, relax your hand for a beat, and repeat until every string rings.',
    page: 'chords',
    params: {},
    variants: byParam('frets', {
      F: '133211',
      Bm: 'x24432',
      'F♯m': '244222',
      'B♭': 'x13331',
      Cm: 'x35543',
    }),
  },
  {
    kind: 'chords',
    type: 'barre',
    // Each shape here has its next one in another part of the neck, on four strings or more
    title: '{variant} in two places',
    instruction:
      'Learn {variant} here, press the right arrow under the box for the next shape, and switch between the two.',
    page: 'chords',
    params: {},
    variants: byParam('frets', {
      G7: '353433',
      Dm7: 'xx0211',
      Am7: '575555',
      Em7: 'xx2433',
      E7: 'xx2434',
    }),
  },
  {
    kind: 'chords',
    type: 'shredder',
    title: 'Color chord {variant}',
    instruction:
      'Play {variant} in short stabs, say the interval under each string, then slide the shape to three other roots.',
    page: 'chords',
    params: {},
    variants: byParam('frets', {
      'E7♯9': 'x7678x',
      D9: 'x54555',
      'F♯m7♭5': '2x221x',
      Cmaj9: 'x3243x',
      'B♭13': '6x678x',
      'B7♭9': 'x2121x',
      Dm9: 'x5355x',
    }),
  },
  {
    kind: 'chords',
    type: 'shredder',
    title: 'Every {variant} up the neck',
    instruction:
      'Play {variant}, then press the right arrow under the box and play each next shape in time, up the neck.',
    page: 'chords',
    params: {},
    variants: byParam('frets', {
      Am7: 'x02010',
      E7: '020100',
      Cmaj7: 'x32000',
      'F♯m7♭5': '2x221x',
      G7: '320001',
    }),
  },
];

const PROGRESSIONS: readonly Exercise[] = [
  {
    kind: 'progressions',
    type: 'open',
    title: 'Three chords: {variant}',
    instruction:
      'Strum {variant} for four beats each, in a loop, and tap a chord above the neck to see its shape.',
    page: 'progressions',
    params: { chords: 'full' },
    variants: [
      { label: 'A, D and E', params: { key: 'A', prog: '1-4-5' } },
      { label: 'G, C and D', params: { key: 'G', prog: '1-4-5' } },
      { label: 'D, G and A', params: { key: 'D', prog: '1-4-5' } },
      { label: 'Am, Dm and E', params: { key: 'A', q: 'minor', prog: '1-4-5' } },
    ],
  },
  {
    kind: 'progressions',
    type: 'open',
    title: 'Four chords: {variant}',
    instruction:
      'Strum {variant} for four slow beats each, and tap the next chord above the neck to see it.',
    page: 'progressions',
    params: { chords: 'full' },
    variants: [
      { label: 'G, D, Em and C', params: { key: 'G', prog: '1-5-6-4' } },
      { label: 'Em, C, G and D', params: { key: 'E', q: 'minor', prog: '1-6-3-7' } },
      { label: 'G, Em, C and D', params: { key: 'G', prog: '1-6-4-5' } },
      { label: 'Em, G, D and C', params: { key: 'E', q: 'minor', prog: '1-3-7-6' } },
    ],
  },
  {
    kind: 'progressions',
    type: 'barre',
    title: 'I-vi-IV-V in {variant}',
    instruction:
      'Strum I-vi-IV-V in {variant} major, two slow bars per chord, and tap each chord above the neck for its shape.',
    page: 'progressions',
    params: { chords: 'full', prog: '1-6-4-5' },
    // `at` starts on the E shape, so all four chords are barre or movable shapes nearby
    variants: [
      { label: 'G', params: { key: 'G', at: '3' } },
      { label: 'A', params: { key: 'A', at: '5' } },
      { label: 'C', params: { key: 'C', at: '8' } },
      { label: 'B♭', params: { key: 'Bb', at: '6' } },
      { label: 'D', params: { key: 'D', at: '10' } },
    ],
  },
  {
    kind: 'progressions',
    type: 'barre',
    title: 'i-VI-III-VII in {variant} minor',
    instruction:
      'Play i-VI-III-VII in {variant} minor with these small three-string chords, moving your fingers as little as you can.',
    page: 'progressions',
    params: { q: 'minor', prog: '1-6-3-7' },
    variants: inKeys('A E D B G'),
  },
  {
    kind: 'progressions',
    type: 'shredder',
    title: 'ii-V-I in {variant} with 7ths',
    instruction:
      'Comp ii-V-I in {variant} major with these 7th chords, then move Start position up the neck and repeat.',
    page: 'progressions',
    params: { chords: '7' },
    variants: inKeys('C F Bb Eb Ab Db F#'),
  },
  {
    kind: 'progressions',
    type: 'shredder',
    title: 'ii-V-i in {variant} minor',
    instruction:
      'Outline ii-V-i in {variant} minor with the chord notes shown, and tap each next chord above the neck in time.',
    page: 'progressions',
    params: { q: 'minor', chords: '7', set: 'dgbe' },
    variants: inKeys('A C# G F# Bb'),
  },
];

const TRIADS: readonly Exercise[] = [
  {
    kind: 'triads',
    type: 'open',
    title: 'Small {variant} major chord',
    instruction:
      'Play this three-note {variant} major chord one string at a time, then strum only its three thin strings.',
    page: 'triads',
    params: {},
    variants: inKeys('A D C E F'),
  },
  {
    kind: 'triads',
    type: 'open',
    title: '{variant} minor to major',
    instruction:
      'Play this {variant} minor chord, tap Maj under Quality, and hear how moving one note changes the mood.',
    page: 'triads',
    params: { q: 'minor' },
    variants: inKeys('A D E C'),
  },
  {
    kind: 'triads',
    type: 'barre',
    title: '{variant} major in three shapes',
    instruction:
      'Play all three {variant} major shapes on the three thinnest strings, two beats each, up the neck and back.',
    page: 'triads',
    params: { inv: '0,1,2' },
    variants: inKeys('C G D F A'),
  },
  {
    kind: 'triads',
    type: 'barre',
    title: '{variant} minor on D, G and B',
    instruction:
      'Play all three {variant} minor shapes on the D, G and B strings, and name the lowest note of each: R, ♭3 or 5.',
    page: 'triads',
    params: { q: 'minor', inv: '0,1,2', sets: 'DGB' },
    variants: inKeys('A E B G D'),
  },
  {
    kind: 'triads',
    type: 'shredder',
    title: '{variant} major on every string set',
    instruction:
      'Stay in one area and play {variant} major on each set of three strings, from the thickest to the thinnest.',
    page: 'triads',
    params: { inv: '0,1,2', sets: 'EAD,ADG,DGB,GBE' },
    variants: inKeys('C Eb F# A Db E Bb'),
  },
  {
    kind: 'triads',
    type: 'shredder',
    title: '{variant} sweeps',
    instruction:
      'Sweep the {variant} triad through every shape up the neck and back, letting no two notes ring together.',
    page: 'triads',
    params: { inv: '0,1,2', neck: '1' },
    variants: [
      { label: 'B diminished', params: { key: 'B', q: 'diminished' } },
      { label: 'C augmented', params: { key: 'C', q: 'augmented' } },
      { label: 'F♯ diminished', params: { key: 'F#', q: 'diminished' } },
      { label: 'E♭ augmented', params: { key: 'Eb', q: 'augmented' } },
      { label: 'G♯ diminished', params: { key: 'G#', q: 'diminished' } },
    ],
  },
];

const SEVENTHS: readonly Exercise[] = [
  {
    kind: 'sevenths',
    type: 'open',
    title: '{variant}maj7 on four strings',
    instruction:
      'Play this {variant}maj7 one string at a time, then strum only the four strings that have a dot.',
    page: 'sevenths',
    params: {},
    // The lowest shape of each chord, which needs three fingers or fewer
    variants: [
      { label: 'G', params: { key: 'G', sets: 'dgbe', inv: '2', at: '0' } },
      { label: 'E', params: { key: 'E', sets: 'dgbe', inv: '3', at: '0' } },
      { label: 'D', params: { key: 'D', sets: 'dgbe', at: '0' } },
      { label: 'A', params: { key: 'A' } },
      { label: 'C', params: { key: 'C', inv: '3', at: '0' } },
    ],
  },
  {
    kind: 'sevenths',
    type: 'open',
    title: '{variant}7, note by note',
    instruction:
      'Pick the four notes of {variant}7 slowly, starting on the dot marked R, and let them all ring together.',
    page: 'sevenths',
    params: { q: 'dom7', sets: 'dgbe' },
    variants: inKeys('D E F G'),
  },
  {
    kind: 'sevenths',
    type: 'barre',
    title: '{variant}7 in four shapes',
    instruction:
      'Play all four {variant}7 shapes on the A, D, G and B strings, four beats each, up the neck and back.',
    page: 'sevenths',
    params: { q: 'dom7', inv: '0,1,2,3' },
    variants: inKeys('A E D G C'),
  },
  {
    kind: 'sevenths',
    type: 'barre',
    title: '{variant}m7 from two strings',
    instruction:
      'Play {variant}m7 with its root on the A string, then with its root on the D string, and switch in time.',
    page: 'sevenths',
    params: { q: 'min7', sets: 'adgb,dgbe' },
    variants: inKeys('C D E B G'),
  },
  {
    kind: 'sevenths',
    type: 'shredder',
    title: '{variant}maj7 on every string set',
    instruction:
      'Stay in one area and play {variant}maj7 on each string set, muting the A string in the E·DGB shapes.',
    page: 'sevenths',
    params: { inv: '0,1,2,3', sets: 'e-dgb,adgb,dgbe' },
    variants: inKeys('C F Bb Eb Ab Db F#'),
  },
  {
    kind: 'sevenths',
    type: 'shredder',
    title: '{variant} up the neck',
    instruction:
      'Climb the four {variant} shapes on the four thinnest strings, two beats each, and name each lowest note.',
    page: 'sevenths',
    params: { inv: '0,1,2,3', sets: 'dgbe' },
    variants: [
      { label: 'Bm7♭5', params: { key: 'B', q: 'min7b5' } },
      { label: 'G♯°7', params: { key: 'G#', q: 'dim7' } },
      { label: 'F♯m7♭5', params: { key: 'F#', q: 'min7b5' } },
      { label: 'C♯°7', params: { key: 'C#', q: 'dim7' } },
      { label: 'Em7♭5', params: { key: 'E', q: 'min7b5' } },
    ],
  },
];

const ARPEGGIOS: readonly Exercise[] = [
  {
    kind: 'arpeggios',
    type: 'open',
    title: '{variant} major, note by note',
    instruction:
      'Play the notes of {variant} major one at a time, from the thickest string to the thinnest and back.',
    page: 'arpeggios',
    params: {},
    variants: inKeys('G A C B D'),
  },
  {
    kind: 'arpeggios',
    type: 'open',
    title: '{variant} minor, note by note',
    instruction:
      'Play the {variant} minor notes one at a time, and hold each dot marked R a little longer.',
    page: 'arpeggios',
    params: { type: 'minor' },
    variants: inKeys('A G B C'),
  },
  {
    kind: 'arpeggios',
    type: 'barre',
    title: '{variant} major, two shapes',
    instruction:
      'Go up the {variant} major arpeggio in the E shape, slide into the D shape above it, and come back down.',
    page: 'arpeggios',
    params: { shapes: 'e,d' },
    variants: inKeys('G A F C B'),
  },
  {
    kind: 'arpeggios',
    type: 'barre',
    title: '{variant}7 in the A shape',
    instruction:
      'Play the {variant}7 arpeggio in the A shape, two notes per beat, and name each one: R, 3, 5 or ♭7.',
    page: 'arpeggios',
    params: { type: 'dom7', shapes: 'a' },
    variants: inKeys('C D B E F'),
  },
  {
    kind: 'arpeggios',
    type: 'shredder',
    title: '{variant}maj7 over the whole neck',
    instruction:
      'Connect all five shapes of {variant}maj7 up the neck, up one and down the next, without a stop.',
    page: 'arpeggios',
    params: { type: 'maj7', shapes: 'c,a,g,e,d', neck: '1' },
    variants: inKeys('C F Bb Eb Ab Db F#'),
  },
  {
    kind: 'arpeggios',
    type: 'shredder',
    title: '{variant} in two shapes',
    instruction:
      'Play {variant} in fast triplets up the E shape and down the D shape, picking each string change cleanly.',
    page: 'arpeggios',
    params: { shapes: 'e,d' },
    variants: [
      { label: 'Bm7♭5', params: { key: 'B', type: 'min7b5' } },
      { label: 'G♯°7', params: { key: 'G#', type: 'dim7' } },
      { label: 'F♯m7♭5', params: { key: 'F#', type: 'min7b5' } },
      { label: 'A°7', params: { key: 'A', type: 'dim7' } },
      { label: 'C♯m7♭5', params: { key: 'C#', type: 'min7b5' } },
    ],
  },
];

const FIND: readonly Exercise[] = [
  {
    kind: 'find',
    type: 'open',
    title: 'Note checklist',
    instruction:
      'Tap each listed note on its string, press Done to check yourself, then press New list and go again.',
    page: 'find',
    params: {},
    variants: inWords('Checklist'),
  },
  {
    kind: 'find',
    type: 'open',
    title: 'Every {variant} on the neck',
    instruction:
      'Tap the {variant} button, tap every place you can find {variant}, then press Done to see what you missed.',
    page: 'find',
    params: { game: 'neck' },
    variants: inWords('E', 'A', 'D', 'G', 'C'),
  },
  {
    kind: 'find',
    type: 'open',
    title: 'Two-minute note hunt',
    instruction:
      'Press Start and tap each note on the string it names, taking your time, until the two minutes are up.',
    page: 'find',
    params: { game: 'flash', time: '120' },
    variants: inWords('2 minutes'),
  },
  {
    kind: 'find',
    type: 'barre',
    title: 'Checklist from fret 5 up',
    instruction:
      'Mark each listed note on its string between frets 5 and 16, then press Done and deal a new list.',
    page: 'find',
    params: {},
    variants: inWords('Checklist'),
  },
  {
    kind: 'find',
    type: 'barre',
    title: 'Every {variant} on the neck',
    instruction:
      'Tap the {variant} button, mark every {variant} on all six strings, press Done, and try to beat your time.',
    page: 'find',
    params: { game: 'neck' },
    variants: inWords('F', 'B', 'C', 'F♯', 'B♭'),
  },
  {
    kind: 'find',
    type: 'barre',
    title: 'One-minute note hunt',
    instruction:
      'Press Start and tap as many notes as you can in one minute, then press Again and beat your score.',
    page: 'find',
    params: { game: 'flash' },
    variants: inWords('1 minute'),
  },
  {
    kind: 'find',
    type: 'shredder',
    title: 'Checklist from fret 10 up',
    instruction:
      'Mark each listed note on its string between frets 10 and 21 as fast as you can, then press Done.',
    page: 'find',
    params: {},
    variants: inWords('Checklist'),
  },
  {
    kind: 'find',
    type: 'shredder',
    title: 'Every {variant} against the clock',
    instruction:
      'Tap the {variant} button, mark every {variant} in under 30 seconds, and press Done with none wrong.',
    page: 'find',
    params: { game: 'neck' },
    variants: inWords('E♭', 'A♭', 'D♭', 'F♯', 'B♭'),
  },
  {
    kind: 'find',
    type: 'shredder',
    title: '30-second sprints',
    instruction:
      'Press Start, find as many notes as you can in 30 seconds without a mistake, then press Again.',
    page: 'find',
    params: { game: 'flash', time: '30' },
    variants: inWords('30 seconds'),
  },
];

export const EXERCISES: readonly Exercise[] = [
  ...WARMUP,
  ...RHYTHM,
  ...CAGED,
  ...SCALES,
  ...THREE_NPS,
  ...CHORDS,
  ...PROGRESSIONS,
  ...TRIADS,
  ...SEVENTHS,
  ...ARPEGGIOS,
  ...FIND,
];
