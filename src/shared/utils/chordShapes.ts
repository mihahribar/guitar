/**
 * Full chord shapes: playable voicings of one chord, found by searching the neck.
 * The Chords page steps through them and the Progressions page plays them.
 *
 * For each 4-fret window up the neck, every combination of muted, open and
 * fretted strings is tried. A candidate is kept when its notes all belong to
 * the chord, every required tone sounds, its lowest note is the chord's
 * bass, its sounding strings sit next to each other, and one hand can fret it:
 * at most 4 fingers, where the notes on the lowest fret may share one barre.
 * Open strings only join shapes fretted at fret 4 or below, as open chords are.
 * The best-scoring shape at each position is kept, so the result walks the
 * chord up the neck. A major or minor chord takes the CAGED page's shape at
 * each of its CAGED positions, even where the search would not find it, as
 * with the minor G shape and its muted B string.
 */

import { CAGED_SHAPES_BY_QUALITY } from '@/shared/constants/cagedShapes';
import { FRETBOARD_CONSTANTS } from '@/shared/constants/fretboard';
import { buildCagedPositions, shapeFret } from '@/shared/utils/cagedPositions';
import { nearest } from '@/shared/utils/fretPositions';
import {
  absoluteOpenPitches,
  calculateChromaticDistance as interval,
  getNoteAtFret,
  STANDARD_TUNING,
} from '@/shared/utils/musicTheory';
import type { ChordShape, ChordSpec, FretState } from '@/shared/types/chordShape';

const STRING_COUNT = STANDARD_TUNING.length;

/** Frets one hand covers without a stretch */
const HAND_SPAN = 4;
const MAX_FINGERS = 4;
/** A shape with an open string is an open-position chord, fretted no higher than this */
const OPEN_POSITION_MAX_FRET = 4;
/**
 * The finder searches the default 21-fret neck, whatever the player's fret count:
 * the chord dictionary and Progressions' full chords stay below the 21st fret
 */
const LAST_FRET = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT;
const MIN_SOUNDING = 3;

const OPEN_PITCHES = absoluteOpenPitches();

/** Where the hand sits: 0 for an open-position shape, else its lowest fretted fret */
export function shapePosition(shape: ChordShape): number {
  const fretted = shape.filter((fret): fret is number => fret !== null && fret > 0);
  if (shape.includes(0) || fretted.length === 0) return 0;
  return Math.min(...fretted);
}

/** Frets between the lowest and highest fretted notes */
function stretch(shape: ChordShape): number {
  const fretted = shape.filter((fret): fret is number => fret !== null && fret > 0);
  return fretted.length > 0 ? Math.max(...fretted) - Math.min(...fretted) : 0;
}

/** Fingers a shape needs, counting the notes on its lowest fret as one barre when one fits */
function fingersNeeded(shape: ChordShape): number {
  const fretted = shape.flatMap((fret, string) =>
    fret !== null && fret > 0 ? [{ string, fret }] : []
  );
  if (fretted.length === 0) return 0;
  const lowest = Math.min(...fretted.map((note) => note.fret));
  const onLowest = fretted.filter((note) => note.fret === lowest).map((note) => note.string);
  const others = fretted.length - onLowest.length;
  // A barre on the lowest fret can't cover an open string between the strings it holds down
  const from = Math.min(...onLowest);
  const to = Math.max(...onLowest);
  const barreFits = onLowest.length > 1 && shape.slice(from, to + 1).every((fret) => fret !== 0);
  return barreFits ? others + 1 : fretted.length;
}

interface Candidate {
  shape: ChordShape;
  score: number;
}

/** The shape's score, or `undefined` when it isn't a playable voicing of the chord */
function scoreShape(shape: ChordShape, spec: ChordSpec, required: readonly number[]) {
  const sounding = shape.flatMap((fret, string) => (fret === null ? [] : [string]));
  if (sounding.length < MIN_SOUNDING) return undefined;
  // Sounding strings must be adjacent: no muted string in the middle of the chord
  if (sounding[sounding.length - 1] - sounding[0] !== sounding.length - 1) return undefined;

  let lowest = Infinity;
  let bass = -1;
  const present = new Set<number>();
  for (const string of sounding) {
    const fret = shape[string] as number;
    const pitchClass = getNoteAtFret(string, fret);
    present.add(interval(spec.root, pitchClass));
    if (OPEN_PITCHES[string] + fret < lowest) {
      lowest = OPEN_PITCHES[string] + fret;
      bass = pitchClass;
    }
  }
  if (bass !== spec.bass) return undefined;
  if (shape.includes(0) && shape.some((fret) => fret !== null && fret > OPEN_POSITION_MAX_FRET)) {
    return undefined;
  }
  // Two pitch classes are an interval, not a chord, to `recognise`
  if (present.size < MIN_SOUNDING) return undefined;
  if (required.some((semitones) => !present.has(semitones))) return undefined;

  const fingers = fingersNeeded(shape);
  if (fingers > MAX_FINGERS) return undefined;

  const omitted = Object.keys(spec.type.tones).length - present.size;
  // More strings and fewer omitted tones sound fuller; fewer fingers and less stretch are easier
  return sounding.length * 10 - omitted * 6 - fingers - stretch(shape) * 2;
}

/** Every combination of string states with fretted notes from `low` to `low + 3` */
function* shapesAt(low: number, allowed: ReadonlySet<number>): Generator<FretState[]> {
  const options = Array.from({ length: STRING_COUNT }, (_, string) => {
    const choices: FretState[] = [null];
    if (low <= OPEN_POSITION_MAX_FRET && allowed.has(getNoteAtFret(string, 0))) choices.push(0);
    for (let fret = low; fret < low + HAND_SPAN && fret <= LAST_FRET; fret++) {
      if (allowed.has(getNoteAtFret(string, fret))) choices.push(fret);
    }
    return choices;
  });
  const shape: FretState[] = [];
  function* walk(string: number): Generator<FretState[]> {
    if (string === STRING_COUNT) {
      yield shape.slice();
      return;
    }
    for (const choice of options[string]) {
      shape[string] = choice;
      yield* walk(string + 1);
    }
  }
  yield* walk(0);
}

/** The CAGED page's shapes of a plain major or minor triad, and none for any other chord */
function cagedShapes(spec: ChordSpec): ChordShape[] {
  if (spec.bass !== spec.root) return [];
  const quality = spec.type.suffix === '' ? 'major' : spec.type.suffix === 'm' ? 'minor' : null;
  if (!quality) return [];
  const patterns = CAGED_SHAPES_BY_QUALITY[quality];
  return buildCagedPositions(spec.root, LAST_FRET).map(({ shape, basePosition }) =>
    patterns[shape].pattern.map((fret) => {
      const absolute = shapeFret(fret, basePosition);
      return absolute === -1 ? null : absolute;
    })
  );
}

/**
 * Playable voicings of a chord, one per position, lowest on the neck first
 *
 * @param spec - The chord to voice; its root, type and bass stay the same in every voicing
 * @returns Shapes in ascending `shapePosition`, each one naming the same chord
 *
 * @example
 * ```typescript
 * findVoicings(cMajor); // [x32010, x35553, …, 8-10-10-9-8-8, …]
 * ```
 */
export function findVoicings(spec: ChordSpec): ChordShape[] {
  const tones = Object.keys(spec.type.tones).map(Number);
  const allowed = new Set(tones.map((semitones) => (spec.root + semitones) % 12));
  const required = tones.filter((semitones) => !spec.type.optional.includes(semitones));

  const best = new Map<number, Candidate>();
  for (let low = 1; low <= LAST_FRET; low++) {
    for (const shape of shapesAt(low, allowed)) {
      const score = scoreShape(shape, spec, required);
      if (score === undefined) continue;
      const position = shapePosition(shape);
      const current = best.get(position);
      if (!current || score > current.score) best.set(position, { shape, score });
    }
  }
  // A CAGED shape wins its position, so the chord walks the shapes the CAGED page draws
  for (const shape of cagedShapes(spec)) {
    best.set(shapePosition(shape), { shape, score: Infinity });
  }
  return [...best.entries()].sort(([a], [b]) => a - b).map(([, candidate]) => candidate.shape);
}

/**
 * The voicing that sits closest to a window start, so picking a new chord keeps
 * the player's place on the neck. An open-position shape counts as fret 1, and
 * a tie goes to the lower voicing.
 */
export function nearestShape(
  voicings: readonly ChordShape[],
  windowStart: number
): ChordShape | undefined {
  return nearest(voicings, (shape) => Math.max(shapePosition(shape), 1), windowStart);
}
