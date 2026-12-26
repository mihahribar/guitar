/**
 * Scale notes on the neck and the positions that split them into playable
 * boxes. Everything is derived from a scale's degrees and real pitches, so the
 * G-B major third shifts every position without a special case.
 */

import { CAGED_SHAPES_BY_QUALITY } from '@/shared/constants/cagedShapes';
import { MAJOR_SCALE_STEPS, type FretCount } from '@/shared/constants/fretboard';
import type { ChordQuality, StringIndex } from '@/shared/types/core';
import { buildCagedPositions, expandShapeFrets } from '@/shared/utils/cagedPositions';
import { dedupeUnisonsByLowestFret, scaleWindow } from '@/shared/utils/fretWindow';
import { KEY_NAMES, MAJOR_SCALE_FIFTHS, mod, notePosition, spellNote } from '@/shared/utils/keys';
import {
  FRETBOARD_CONSTANTS,
  STANDARD_TUNING,
  absoluteOpenPitches,
  getNoteAtFret,
} from '@/shared/utils/musicTheory';
import { SCALES, type ScaleDef } from '@/shared/constants/scales';

const OCTAVE = FRETBOARD_CONSTANTS.CHROMATIC_OCTAVE;
const OPEN_PITCHES = absoluteOpenPitches(STANDARD_TUNING);
const LOW_E = 5 as StringIndex;

export type PositionSystem = 'caged' | 'nps';

export interface ScaleNote {
  stringIndex: StringIndex;
  fret: number;
  /** Index into the scale's degrees */
  degree: number;
}

/** One playable box of a scale */
export interface ScalePosition {
  /** CAGED letter, or the index of the degree the box starts on for 2 and 3 notes per string */
  id: string;
  /** Lowest fret of the box, which orders the walk up the neck */
  startFret: number;
  notes: ScaleNote[];
}

export function scaleById(id: string): ScaleDef | undefined {
  return SCALES.find((scale) => scale.id === id);
}

/** Degree number and accidental shift, e.g. `b3` is 3 lowered by one */
function parseDegree(degree: string): { number: number; shift: number } {
  const [, accidentals, number] = degree.match(/^(b*|#*)(\d+)$/) ?? ['', '', '1'];
  const shift = accidentals.startsWith('#') ? accidentals.length : -accidentals.length;
  return { number: Number(number), shift };
}

/** Semitones above the root, e.g. `b3` is 3 and `#4` is 6 */
export function degreeSemitones(degree: string): number {
  const { number, shift } = parseDegree(degree);
  return MAJOR_SCALE_STEPS[(number - 1) % 7] + OCTAVE * Math.floor((number - 1) / 7) + shift;
}

function scaleSemitones(scale: ScaleDef): number[] {
  return scale.degrees.map(degreeSemitones);
}

/** Degree label for display, with ♭ and ♯ */
export function displayDegree(degree: string): string {
  return degree.replace(/b/g, '♭').replace(/#/g, '♯');
}

/** The tonic triad's quality: major with a 3, minor with only a ♭3, major otherwise */
function tonicQuality(scale: ScaleDef): ChordQuality {
  if (scale.degrees.includes('3')) return 'major';
  return scale.degrees.includes('b3') ? 'minor' : 'major';
}

/** Line-of-fifths position of the root, spelled as a key of the tonic's quality writes it */
function rootPosition(root: number, quality: ChordQuality): number {
  return notePosition(KEY_NAMES[quality][root]) ?? 0;
}

/** Root name for display, e.g. `E♭` */
export function spellRoot(root: number, scale: ScaleDef): string {
  return spellNote(rootPosition(root, tonicQuality(scale)));
}

/** Every note of the scale spelled from the root, one letter per degree number */
export function spellScale(root: number, scale: ScaleDef): string[] {
  const rootPos = rootPosition(root, tonicQuality(scale));
  return scale.degrees.map((degree) => {
    const { number, shift } = parseDegree(degree);
    return spellNote(rootPos + MAJOR_SCALE_FIFTHS[(number - 1) % 7] + 7 * shift);
  });
}

/** Index of the scale degree at a pitch class, or -1 when it is not in the scale */
function degreeAt(root: number, scale: ScaleDef, pitchClass: number): number {
  return scaleSemitones(scale).findIndex(
    (semitones) => mod(root + semitones, OCTAVE) === pitchClass
  );
}

/** Pentatonic scales take two notes a string, the rest three */
export function notesPerString(scale: ScaleDef): number {
  return scale.degrees.length <= 5 ? 2 : 3;
}

/**
 * Positions of N notes per string: each starts on a scale degree on the low E
 * and walks up the scale, N notes on each string, to the high E. A box that
 * runs off the neck is left out; its octave twin is kept.
 */
function npsPositions(
  root: number,
  scale: ScaleDef,
  perString: number,
  fretCount: FretCount
): ScalePosition[] {
  const semitones = scaleSemitones(scale);
  const count = semitones.length;
  const stepAfter = (index: number) => {
    const here = semitones[index % count];
    const next = index % count === count - 1 ? OCTAVE : semitones[(index % count) + 1];
    return next - here;
  };

  const positions: ScalePosition[] = [];
  for (let start = 0; start < count; start++) {
    const firstFret = mod(root + semitones[start] - STANDARD_TUNING[LOW_E], OCTAVE);
    for (let startFret = firstFret; startFret <= fretCount; startFret += OCTAVE) {
      const notes: ScaleNote[] = [];
      let pitch = OPEN_PITCHES[LOW_E] + startFret;
      let index = start;
      for (let stringIndex = LOW_E; stringIndex >= 0; stringIndex--) {
        for (let n = 0; n < perString; n++) {
          notes.push({
            stringIndex: stringIndex as StringIndex,
            fret: pitch - OPEN_PITCHES[stringIndex],
            degree: index % count,
          });
          pitch += stepAfter(index);
          index++;
        }
      }
      if (notes.every(({ fret }) => fret >= 0 && fret <= fretCount)) {
        positions.push({
          id: String(start),
          startFret: Math.min(...notes.map((n) => n.fret)),
          notes,
        });
      }
    }
  }
  return positions;
}

/**
 * The five CAGED positions: the scale notes inside each shape of the tonic
 * chord, one fret either side, with a pitch on two strings kept at its lower
 * fret, as the CAGED page's scale overlay draws them.
 */
function cagedPositions(root: number, scale: ScaleDef, fretCount: FretCount): ScalePosition[] {
  const quality = tonicQuality(scale);
  return buildCagedPositions(root, fretCount).flatMap(({ shape, basePosition }) => {
    const shapeFrets = expandShapeFrets(
      CAGED_SHAPES_BY_QUALITY[quality][shape].pattern,
      basePosition
    );
    if (shapeFrets.length === 0) return [];
    const { minFret, maxFret } = scaleWindow(shapeFrets, fretCount);
    const candidates: { stringIndex: number; fretNumber: number; degree: number }[] = [];
    for (let stringIndex = 0; stringIndex < STANDARD_TUNING.length; stringIndex++) {
      for (let fretNumber = minFret; fretNumber <= maxFret; fretNumber++) {
        const degree = degreeAt(root, scale, getNoteAtFret(stringIndex, fretNumber));
        if (degree !== -1) candidates.push({ stringIndex, fretNumber, degree });
      }
    }
    const notes = dedupeUnisonsByLowestFret(candidates).map(
      ({ stringIndex, fretNumber, degree }) => ({
        stringIndex: stringIndex as StringIndex,
        fret: fretNumber,
        degree,
      })
    );
    return [{ id: shape, startFret: minFret, notes }];
  });
}

/**
 * The extra notes of a scale built on a base, such as the blues ♭5, added to
 * each base box between its lowest and highest fret.
 */
function withExtraNotes(
  positions: readonly ScalePosition[],
  root: number,
  scale: ScaleDef,
  base: ScaleDef
): ScalePosition[] {
  const toScaleDegree = (baseDegree: number) => scale.degrees.indexOf(base.degrees[baseDegree]);
  const extras = scale.degrees
    .map((degree, index) => ({ degree, index }))
    .filter(({ degree }) => !base.degrees.includes(degree));

  return positions.map((position) => {
    const frets = position.notes.map((note) => note.fret);
    const low = Math.min(...frets);
    const high = Math.max(...frets);
    const notes = position.notes.map((note) => ({ ...note, degree: toScaleDegree(note.degree) }));
    for (let stringIndex = 0; stringIndex < STANDARD_TUNING.length; stringIndex++) {
      for (let fret = low; fret <= high; fret++) {
        const pitchClass = getNoteAtFret(stringIndex, fret);
        const extra = extras.find(
          ({ degree }) => mod(root + degreeSemitones(degree), OCTAVE) === pitchClass
        );
        if (extra)
          notes.push({ stringIndex: stringIndex as StringIndex, fret, degree: extra.index });
      }
    }
    return { ...position, notes };
  });
}

/** Every position of the scale in the system on a neck of `fretCount` frets, ordered up the neck */
export function buildPositions(
  root: number,
  scale: ScaleDef,
  system: PositionSystem,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): ScalePosition[] {
  const base = scale.base ? scaleById(scale.base) : undefined;
  const source = base ?? scale;
  const positions =
    system === 'caged'
      ? cagedPositions(root, source, fretCount)
      : npsPositions(root, source, notesPerString(source), fretCount);
  const full = base ? withExtraNotes(positions, root, scale, base) : positions;
  return full.sort((a, b) => a.startFret - b.startFret || a.id.localeCompare(b.id));
}

/** The position ids of the system in chip order */
export function positionIds(scale: ScaleDef, system: PositionSystem): string[] {
  if (system === 'caged') return ['C', 'A', 'G', 'E', 'D'];
  const source = scale.base ? (scaleById(scale.base) ?? scale) : scale;
  return source.degrees.map((_, index) => String(index));
}

const MODE_IDS = ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'];
const MODE_SHORT = ['Ion', 'Dor', 'Phr', 'Lyd', 'Mix', 'Aeo', 'Loc'];

/** Which mode of the major scale this scale is, 0 = Ionian, or -1 for any other scale */
function modeIndexOf(scale: ScaleDef): number {
  const id = scale.id === 'major' ? 'ionian' : scale.id === 'minor' ? 'aeolian' : scale.id;
  return MODE_IDS.indexOf(id);
}

/**
 * The major-scale mode a notes-per-string position plays, as the 3NPS page
 * names it: position 1 of A Aeolian is the Aeolian box, position 2 the Locrian
 * one. Undefined for CAGED and for scales outside the major-scale family.
 */
function positionMode(scale: ScaleDef, id: string, system: PositionSystem): number | undefined {
  const mode = modeIndexOf(scale);
  return system === 'nps' && mode !== -1 ? (mode + Number(id)) % MODE_IDS.length : undefined;
}

/**
 * Chip label of a position: its CAGED letter, its mode for a major-scale mode
 * in notes-per-string ("Dor"), or else its number counted from the box on the root.
 */
export function positionLabel(scale: ScaleDef, id: string, system: PositionSystem): string {
  if (system === 'caged') return id;
  const mode = positionMode(scale, id, system);
  return mode === undefined ? String(Number(id) + 1) : MODE_SHORT[mode];
}

/**
 * Index into the position colours. A mode position takes its mode's colour,
 * so the Dorian box is the same orange as on the 3NPS page.
 */
export function positionColorIndex(scale: ScaleDef, id: string, system: PositionSystem): number {
  return positionMode(scale, id, system) ?? positionIds(scale, system).indexOf(id);
}

/** The scale's name inside a sentence: modes keep their capital, "A Dorian" but "A minor pentatonic" */
export function scaleInSentence(scale: ScaleDef): string {
  return /^(Ionian|Dorian|Phrygian|Lydian|Mixolydian|Aeolian|Locrian)/.test(scale.name)
    ? scale.name
    : scale.name.toLowerCase();
}

/**
 * How the scale relates to others, as players say it: "2nd mode of B♭ major",
 * or the relative pentatonic.
 */
export function relationOf(root: number, scale: ScaleDef): string | undefined {
  const ordinals = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'];
  const modeIndex = modeIndexOf(scale);
  if (modeIndex !== -1) {
    const parent = mod(root - MAJOR_SCALE_STEPS[modeIndex], OCTAVE);
    const parentName = spellNote(notePosition(KEY_NAMES.major[parent]) ?? 0);
    return modeIndex === 0 ? undefined : `${ordinals[modeIndex]} mode of ${parentName} major`;
  }
  if (scale.id === 'minor-pentatonic' || scale.id === 'blues') {
    const relative = mod(root + 3, OCTAVE);
    return `Same notes as ${spellNote(notePosition(KEY_NAMES.major[relative]) ?? 0)} major pentatonic${
      scale.id === 'blues' ? ' plus the ♭5' : ''
    }`;
  }
  if (scale.id === 'major-pentatonic' || scale.id === 'major-blues') {
    const relative = mod(root - 3, OCTAVE);
    return `Same notes as ${spellNote(notePosition(KEY_NAMES.minor[relative]) ?? 0)} minor pentatonic${
      scale.id === 'major-blues' ? ' plus the ♭3' : ''
    }`;
  }
  return undefined;
}
