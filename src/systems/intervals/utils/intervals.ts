/**
 * Interval shapes on the neck. Pitches come from `absoluteOpenPitches`, so the
 * G-B major 3rd shifts every shape that crosses it without a special case.
 */

import { absoluteOpenPitches, FRETBOARD_CONSTANTS } from '@/shared/utils/musicTheory';
import { mod } from '@/shared/utils/keys';
import { INTERVAL_NUMBERS, type IntervalQuality } from '../constants/intervals';

const OPEN = absoluteOpenPitches();
const MAX_FRET = FRETBOARD_CONSTANTS.MAX_FRET;

export interface FretSpot {
  stringIndex: number;
  fret: number;
}

/** Absolute pitch at a spot, on the scale of `absoluteOpenPitches` */
function pitchAt({ stringIndex, fret }: FretSpot): number {
  return OPEN[stringIndex] + fret;
}

/** The fret on a string with pitch class `pc` nearest `fret` */
export function nearestFretOfPitchClass(stringIndex: number, pc: number, fret: number): number {
  const first = mod(pc - OPEN[stringIndex], 12);
  let best = first;
  for (let f = first; f <= MAX_FRET; f += 12) {
    if (Math.abs(f - fret) < Math.abs(best - fret)) best = f;
  }
  return best;
}

/**
 * The same pitch on another string, or when that is off the string, the same
 * note at the fret nearest the one it came from
 */
export function moveToString(root: FretSpot, stringIndex: number): FretSpot {
  const fret = pitchAt(root) - OPEN[stringIndex];
  if (fret >= 0 && fret <= MAX_FRET) return { stringIndex, fret };
  return {
    stringIndex,
    fret: nearestFretOfPitchClass(stringIndex, mod(pitchAt(root), 12), root.fret),
  };
}

/** Frets searched for intervals: a hand position around the root, kept on the neck */
export function shapeWindow(rootFret: number): [number, number] {
  return [Math.max(0, rootFret - 3), Math.min(MAX_FRET, rootFret + 4)];
}

/** Semitones of the selected interval numbers in one quality, in chip order */
export function semitonesOf(numbers: readonly number[], quality: IntervalQuality): number[] {
  return INTERVAL_NUMBERS.filter((n) => numbers.includes(n.number)).map(
    (n) => n.semitones[quality]
  );
}

export interface ShapeTarget extends FretSpot {
  /** Semitones above the root this spot sounds; 12 is the octave */
  semitones: number;
  /** Lower in pitch than the root, so it sounds the interval inverted */
  below: boolean;
}

/**
 * Every spot in the window around the root that sounds a selected interval.
 * A spot is matched by pitch class, so it counts below the root too. The
 * octave matches the root's pitch class anywhere but the root's own pitch.
 * The selected semitones are distinct as pitch classes, so a spot sounds one.
 */
export function shapeTargets(root: FretSpot, semitones: readonly number[]): ShapeTarget[] {
  const [low, high] = shapeWindow(root.fret);
  const rootPitch = pitchAt(root);
  const targets: ShapeTarget[] = [];
  for (let stringIndex = 0; stringIndex < OPEN.length; stringIndex++) {
    for (let fret = low; fret <= high; fret++) {
      const spot = { stringIndex, fret };
      const pitch = pitchAt(spot);
      if (pitch === rootPitch) continue;
      const match = semitones.find((n) => mod(n, 12) === mod(pitch - rootPitch, 12));
      if (match !== undefined)
        targets.push({ ...spot, semitones: match, below: pitch < rootPitch });
    }
  }
  return targets;
}
