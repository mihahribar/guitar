/**
 * Names the chord a fret shape plays
 *
 * Every sounding pitch class is tried as the root against every type in
 * `CHORD_TYPES`. A reading matches when every note is a tone of the type and
 * every tone the type needs is sounding. Readings rank by three keys: the bass
 * is the root, fewer omitted tones, then table order. Rootless readings are
 * never made, because the root must be one of the sounding notes.
 */

import { CHORD_NOTE_NAMES } from '../constants/noteNames';
import {
  absoluteOpenPitches,
  calculateChromaticDistance as interval,
  getNoteAtFret,
} from '@/shared/utils/musicTheory';
import { noteParam, notePosition } from '@/shared/utils/keys';
import type { ChordShape, StringLabel } from '../types/chordBox';
import { CHORD_TYPES, GENERIC_INTERVAL_LABELS, INTERVAL_NAMES } from '../constants/chordTypes';
import type { ChordType } from '../constants/chordTypes';

type Labels = readonly (StringLabel | null)[];

/** A chord by name alone: its root, type and bass note, all pitch classes */
export interface ChordSpec {
  root: number;
  type: ChordType;
  /** Equals `root` unless the chord is a slash chord */
  bass: number;
}

/** One way to name the shape */
export interface Reading extends ChordSpec {
  /** Full name as printed and as written in a link, e.g. `Am7/C` */
  name: string;
  /** Tones of the type that don't sound */
  omitted: number;
  /** Note and role per string, index 0 = high E; muted strings are `null` */
  labels: Labels;
}

export type Recognition =
  | { kind: 'empty'; labels: Labels }
  | { kind: 'note'; name: string; labels: Labels }
  | { kind: 'dyad'; name: string; labels: Labels }
  | { kind: 'chord'; readings: readonly Reading[] }
  | { kind: 'none'; pitchClasses: readonly number[]; labels: Labels };

const OPEN_PITCHES = absoluteOpenPitches();

interface Sounding {
  string: number;
  pitchClass: number;
}

/** Fifths above the root of each scale degree, 1 to 7 */
const DEGREE_FIFTHS = [0, 2, 4, -1, 1, 3, 5];

/**
 * Note a chord tone names, spelled from its root and its role: the `b3` of
 * Bb is Db and the `3` of B is D#. Each `b` lowers the degree a semitone and
 * each `#` raises it, so a `bb7` is a double flat.
 *
 * @example
 * ```typescript
 * spellTone(10, 'b3'); // 'Db'
 * spellTone(0, '#9'); // 'D#'
 * ```
 */
export function spellTone(root: number, role: string): string {
  const [, shifts, degree] = role.match(/^(b*|#*)(\d+)$/) ?? ['', '', '1'];
  const shift = shifts.startsWith('#') ? shifts.length : -shifts.length;
  const position =
    notePosition(CHORD_NOTE_NAMES[root])! + DEGREE_FIFTHS[(Number(degree) - 1) % 7] + 7 * shift;
  return noteParam(position);
}

/**
 * Note and role per string. Notes are spelled from `root`, the note the roles
 * count from; without one they take the fixed `CHORD_NOTE_NAMES`.
 */
function labelsFor(
  shape: ChordShape,
  sounding: readonly Sounding[],
  role: (pitchClass: number) => string,
  root?: number
): Labels {
  return shape.map((_, string) => {
    const note = sounding.find((entry) => entry.string === string);
    if (!note) return null;
    const tone = role(note.pitchClass);
    return {
      note: root === undefined ? CHORD_NOTE_NAMES[note.pitchClass] : spellTone(root, tone),
      interval: tone,
    };
  });
}

/** Name of a chord as printed and written in a link, e.g. `Am7/C` */
export function chordName(root: number, suffix: string, bass: number): string {
  const name = `${CHORD_NOTE_NAMES[root]}${suffix}`;
  return root === bass ? name : `${name}/${CHORD_NOTE_NAMES[bass]}`;
}

/** Readings of three or more pitch classes, best first */
function readingsFor(
  shape: ChordShape,
  sounding: readonly Sounding[],
  pitchClasses: readonly number[],
  bass: number
): Reading[] {
  const ranked: { reading: Reading; rank: number }[] = [];
  for (const root of pitchClasses) {
    const present = new Set(pitchClasses.map((pitchClass) => interval(root, pitchClass)));
    CHORD_TYPES.forEach((type, rank) => {
      const tones = Object.keys(type.tones).map(Number);
      const fits = [...present].every((semitones) => semitones in type.tones);
      const missing = tones.filter((semitones) => !present.has(semitones));
      if (!fits || missing.some((semitones) => !type.optional.includes(semitones))) return;
      ranked.push({
        reading: {
          name: chordName(root, type.suffix, bass),
          root,
          bass,
          type,
          omitted: missing.length,
          labels: labelsFor(
            shape,
            sounding,
            (pitchClass) => type.tones[interval(root, pitchClass)],
            root
          ),
        },
        rank,
      });
    });
  }
  ranked.sort(
    (a, b) =>
      Number(b.reading.root === bass) - Number(a.reading.root === bass) ||
      a.reading.omitted - b.reading.omitted ||
      a.rank - b.rank
  );
  const readings = ranked.map((entry) => entry.reading);
  return readings.filter(
    (reading, index) => readings.findIndex((other) => other.name === reading.name) === index
  );
}

/**
 * Name the chord a shape plays
 *
 * @param shape - One fret state per string, index 0 = high E
 * @returns `chord` with readings best first, or what the notes are when they name no chord
 *
 * @example
 * ```typescript
 * recognise([0, 1, 0, 2, 3, null]); // x32010 → { kind: 'chord', readings: [{ name: 'C', … }] }
 * ```
 */
export function recognise(shape: ChordShape): Recognition {
  const sounding: Sounding[] = [];
  let bass = -1;
  let lowest = Infinity;
  shape.forEach((fret, string) => {
    if (fret === null) return;
    const pitchClass = getNoteAtFret(string, fret);
    sounding.push({ string, pitchClass });
    if (OPEN_PITCHES[string] + fret < lowest) {
      lowest = OPEN_PITCHES[string] + fret;
      bass = pitchClass;
    }
  });

  if (sounding.length === 0) return { kind: 'empty', labels: shape.map(() => null) };

  // Pitch classes in order up from the bass
  const pitchClasses = [...new Set(sounding.map((entry) => entry.pitchClass))].sort(
    (a, b) => interval(bass, a) - interval(bass, b)
  );
  const fromBass = (pitchClass: number) => GENERIC_INTERVAL_LABELS[interval(bass, pitchClass)];

  if (pitchClasses.length === 1) {
    return {
      kind: 'note',
      name: CHORD_NOTE_NAMES[bass],
      labels: labelsFor(shape, sounding, fromBass),
    };
  }

  if (pitchClasses.length === 2) {
    const upper = pitchClasses[1];
    const semitones = interval(bass, upper);
    // A fifth above the bass, or a fourth above it (the fifth inverted), is a power chord
    if (semitones === 7 || semitones === 5) {
      const root = semitones === 7 ? bass : upper;
      return {
        kind: 'dyad',
        name: chordName(root, '5', bass),
        labels: labelsFor(shape, sounding, (pitchClass) => (pitchClass === root ? 'R' : '5'), root),
      };
    }
    return {
      kind: 'dyad',
      name: INTERVAL_NAMES[semitones],
      labels: labelsFor(shape, sounding, fromBass, bass),
    };
  }

  const readings = readingsFor(shape, sounding, pitchClasses, bass);
  if (readings.length > 0) return { kind: 'chord', readings };
  return { kind: 'none', pitchClasses, labels: labelsFor(shape, sounding, fromBass) };
}
