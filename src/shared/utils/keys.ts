/**
 * Major and minor keys, spelled the way a theory book spells them
 *
 * Every note here is a position on the line of fifths: C = 0, G = 1, D = 2,
 * F = -1, B♭ = -2, F♯ = 6. Unlike a pitch class, the position keeps the
 * spelling, so G♭ (-6) and F♯ (6) stay different notes. A key is stored as the
 * position of its relative major, which is also its signature: 3 is three
 * sharps, -3 is three flats. The 15 keys of each mode run from -7 (C♭ major,
 * A♭ minor) to 7 (C♯ major, A♯ minor).
 */

import { parseEnum, parseNoteName, withoutDefaults } from './urlParams';

export type KeyMode = 'major' | 'minor';

/**
 * The twelve keys of each mode as usually written, indexed by pitch class, in
 * ASCII as links write them; `accidentals()` turns them into ♭ and ♯ for display.
 * Each name is the one with fewer accidentals in its key signature, so the
 * minor keys differ from the major ones: C#m (4 sharps), not Dbm, and G#m (5
 * sharps), not Abm (7 flats).
 */
export const KEY_NAMES: Record<KeyMode, readonly string[]> = {
  major: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
  minor: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'],
};

export interface MusicalKey {
  /** Signature: sharps when positive, flats when negative, -7 to 7 */
  fifths: number;
  mode: KeyMode;
}

type TriadQuality = 'major' | 'minor' | 'diminished';

export interface DiatonicChord {
  /** Roman numeral in the key, e.g. `ii` or `vii°` */
  numeral: string;
  /** Chord root on the line of fifths */
  root: number;
  quality: TriadQuality;
  /** Degree of the chord root in the relative major scale, 0 (I) to 6 (vii°) */
  parentDegree: number;
}

export const MAX_ACCIDENTALS = 7;

const LETTERS = 'FCGDAEB';
/** Line-of-fifths position of each natural note */
const NATURAL_FIFTHS = { f: -1, c: 0, g: 1, d: 2, a: 3, e: 4, b: 5 } as const;
/** A minor tonic sits three fifths above its relative major (C to A) */
const MINOR_OFFSET = 3;

/** Chord roots of a major scale as fifths above the tonic, in scale order */
const MAJOR_SCALE_CHORDS: readonly { offset: number; quality: TriadQuality }[] = [
  { offset: 0, quality: 'major' },
  { offset: 2, quality: 'minor' },
  { offset: 4, quality: 'minor' },
  { offset: -1, quality: 'major' },
  { offset: 1, quality: 'major' },
  { offset: 3, quality: 'minor' },
  { offset: 5, quality: 'diminished' },
];

/** Fifths above the tonic of each major scale degree, 1 to 7, e.g. the 4th (F in C) is -1 */
export const MAJOR_SCALE_FIFTHS: readonly number[] = MAJOR_SCALE_CHORDS.map(({ offset }) => offset);
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/** The natural minor scale starts on the sixth degree of its relative major */
const MINOR_START_DEGREE = 5;

/** Sharps are added F C G D A E B, flats B E A D G C F */
const FIRST_SHARP = 6;
const FIRST_FLAT = -2;

/** Remainder that is never negative, e.g. `mod(-1, 12)` is 11 */
export function mod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

/** Letter and accidental count (sharps positive) of a line-of-fifths position */
function noteParts(position: number): { letter: string; accidentals: number } {
  return {
    letter: LETTERS[mod(position + 1, 7)],
    accidentals: Math.floor((position + 1) / 7),
  };
}

/** Display name, e.g. `B♭`, `F♯`, `C` */
export function spellNote(position: number): string {
  const { letter, accidentals } = noteParts(position);
  return letter + (accidentals > 0 ? '♯' : '♭').repeat(Math.abs(accidentals));
}

/** Name as written in a link, e.g. `Bb`, `F#` */
export function noteParam(position: number): string {
  const { letter, accidentals } = noteParts(position);
  return letter + (accidentals > 0 ? '#' : 'b').repeat(Math.abs(accidentals));
}

/** Line-of-fifths position of a note name, e.g. `Bb` is -2, or nothing for a name that is not a note */
export function notePosition(name: string | null): number | undefined {
  const note = parseNoteName(name);
  return note && NATURAL_FIFTHS[note.letter] + 7 * note.shift;
}

/** Pitch class, 0 = C */
export function pitchClass(position: number): number {
  return mod(7 * position, 12);
}

/** Tonic of the key on the line of fifths */
export function tonic(key: MusicalKey): number {
  return key.fifths + (key.mode === 'minor' ? MINOR_OFFSET : 0);
}

/** E.g. `E♭ minor` */
export function keyName(key: MusicalKey): string {
  return `${spellNote(tonic(key))} ${key.mode}`;
}

/** The key with the same signature in the other mode */
export function relativeKey(key: MusicalKey): MusicalKey {
  return { fifths: key.fifths, mode: key.mode === 'major' ? 'minor' : 'major' };
}

/** Back into -7 to 7 by its enharmonic twin, e.g. G♯ major (8) becomes A♭ major (-4) */
function wrapFifths(fifths: number): number {
  if (fifths > MAX_ACCIDENTALS) return fifths - 12;
  if (fifths < -MAX_ACCIDENTALS) return fifths + 12;
  return fifths;
}

/**
 * One fifth around the circle: `1` is clockwise (sharpward), `-1` counterclockwise.
 * The direction keeps the spelling, so sharps run on to C♯ before wrapping to
 * A♭, and flats run on to C♭ before wrapping to E.
 */
export function stepKey(key: MusicalKey, direction: 1 | -1): MusicalKey {
  return { fifths: wrapFifths(key.fifths + direction), mode: key.mode };
}

/** Sharps or flats in the order they are written, as line-of-fifths positions */
export function signatureNotes(key: MusicalKey): number[] {
  const count = Math.abs(key.fifths);
  return Array.from({ length: count }, (_, i) =>
    key.fifths > 0 ? FIRST_SHARP + i : FIRST_FLAT - i
  );
}

/**
 * The seven notes of the key from its tonic, as line-of-fifths positions:
 * G major is G A B C D E F♯. They are the roots of the key's seven chords.
 */
export function scaleNotes(key: MusicalKey): number[] {
  return diatonicChords(key).map((chord) => chord.root);
}

/** E.g. `3 flats: B♭ E♭ A♭`, or `No sharps or flats` */
export function describeSignature(key: MusicalKey): string {
  const count = Math.abs(key.fifths);
  if (count === 0) return 'No sharps or flats';
  const kind = key.fifths > 0 ? 'sharp' : 'flat';
  const notes = signatureNotes(key).map(spellNote).join(' ');
  return `${count} ${kind}${count === 1 ? '' : 's'}: ${notes}`;
}

/** The seven triads of the key, from its tonic: I to vii° in major, i to VII in minor */
export function diatonicChords(key: MusicalKey): DiatonicChord[] {
  const start = key.mode === 'minor' ? MINOR_START_DEGREE : 0;
  return Array.from({ length: 7 }, (_, step) => {
    const parentDegree = (start + step) % 7;
    const { offset, quality } = MAJOR_SCALE_CHORDS[parentDegree];
    const roman = ROMAN[step];
    const numeral =
      quality === 'major' ? roman : roman.toLowerCase() + (quality === 'diminished' ? '°' : '');
    return { numeral, root: key.fifths + offset, quality, parentDegree };
  });
}

/** E.g. `Am`, `F♯°`, `B♭` */
export function chordName(chord: Pick<DiatonicChord, 'root' | 'quality'>): string {
  const suffix = { major: '', minor: 'm', diminished: '°' }[chord.quality];
  return spellNote(chord.root) + suffix;
}

const DEFAULT_KEY: MusicalKey = { fifths: 0, mode: 'major' };

const KEY_MODES: readonly KeyMode[] = ['major', 'minor'];

function encodeAll(key: MusicalKey): URLSearchParams {
  return new URLSearchParams({ key: noteParam(tonic(key)), q: key.mode });
}

/** `key=Eb&q=minor`; C and major are the defaults and are left out */
export function encodeKey(key: MusicalKey): URLSearchParams {
  return withoutDefaults(
    encodeAll(key),
    new URLSearchParams({ key: noteParam(tonic(DEFAULT_KEY)), q: DEFAULT_KEY.mode })
  );
}

/**
 * Key from a link. `key` and `q` fall back to C and major on their own, so
 * `?q=minor` is C minor. A spelling no key uses, such as G♯ major, becomes its
 * enharmonic key with fewer accidentals (A♭ major).
 */
export function decodeKey(params: URLSearchParams): MusicalKey {
  const mode = parseEnum(params.get('q'), KEY_MODES) ?? DEFAULT_KEY.mode;
  // A missing or unknown tonic falls back to C in the requested mode
  return keyFromName(params.get('key'), mode) ?? keyFromName('C', mode)!;
}

/**
 * The key with this tonic, e.g. `Eb` and minor, or nothing for a name that is
 * not a note. A tonic past 7 accidentals becomes its enharmonic twin.
 */
export function keyFromName(name: string | null, mode: KeyMode): MusicalKey | undefined {
  const tonicPosition = notePosition(name);
  if (tonicPosition === undefined) return undefined;
  const fifths = tonicPosition - (mode === 'minor' ? MINOR_OFFSET : 0);
  return { fifths: wrapFifths(fifths), mode };
}
