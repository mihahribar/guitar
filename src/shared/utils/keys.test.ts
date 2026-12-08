import { describe, expect, it } from 'vitest';
import {
  chordName,
  decodeKey,
  describeSignature,
  diatonicChords,
  encodeKey,
  keyName,
  pitchClass,
  relativeKey,
  scaleNotes,
  signatureNotes,
  spellNote,
  stepKey,
  type MusicalKey,
} from './keys';

/** Theory-book table: accidentals in the signature, major key, relative minor */
const KEY_TABLE: readonly [number, string, string][] = [
  [-7, 'C♭', 'A♭'],
  [-6, 'G♭', 'E♭'],
  [-5, 'D♭', 'B♭'],
  [-4, 'A♭', 'F'],
  [-3, 'E♭', 'C'],
  [-2, 'B♭', 'G'],
  [-1, 'F', 'D'],
  [0, 'C', 'A'],
  [1, 'G', 'E'],
  [2, 'D', 'B'],
  [3, 'A', 'F♯'],
  [4, 'E', 'C♯'],
  [5, 'B', 'G♯'],
  [6, 'F♯', 'D♯'],
  [7, 'C♯', 'A♯'],
];

const major = (fifths: number): MusicalKey => ({ fifths, mode: 'major' });
const minor = (fifths: number): MusicalKey => ({ fifths, mode: 'minor' });
const names = (key: MusicalKey) => diatonicChords(key).map(chordName);
const numerals = (key: MusicalKey) => diatonicChords(key).map((chord) => chord.numeral);

describe('spelling', () => {
  it('spells the line of fifths', () => {
    expect([-8, -2, -1, 0, 1, 6, 12].map(spellNote)).toEqual([
      'F♭',
      'B♭',
      'F',
      'C',
      'G',
      'F♯',
      'B♯',
    ]);
  });

  it('keeps enharmonic notes apart but on one pitch', () => {
    expect(spellNote(6)).not.toBe(spellNote(-6));
    expect(pitchClass(6)).toBe(pitchClass(-6));
    expect(pitchClass(-2)).toBe(10);
  });
});

describe('keys', () => {
  it.each(KEY_TABLE)('signature %i is %s major and %s minor', (fifths, majorTonic, minorTonic) => {
    expect(keyName(major(fifths))).toBe(`${majorTonic} major`);
    expect(keyName(minor(fifths))).toBe(`${minorTonic} minor`);
  });

  it('writes sharps and flats in their standard order', () => {
    expect(signatureNotes(major(7)).map(spellNote)).toEqual([
      'F♯',
      'C♯',
      'G♯',
      'D♯',
      'A♯',
      'E♯',
      'B♯',
    ]);
    expect(signatureNotes(major(-7)).map(spellNote)).toEqual([
      'B♭',
      'E♭',
      'A♭',
      'D♭',
      'G♭',
      'C♭',
      'F♭',
    ]);
    expect(signatureNotes(major(0))).toEqual([]);
  });

  it('lists the seven notes of the key from its tonic', () => {
    expect(scaleNotes(major(1)).map(spellNote)).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F♯']);
    expect(scaleNotes(minor(-6)).map(spellNote)).toEqual(['E♭', 'F', 'G♭', 'A♭', 'B♭', 'C♭', 'D♭']);
    expect(scaleNotes(major(7)).map(spellNote)).toEqual(['C♯', 'D♯', 'E♯', 'F♯', 'G♯', 'A♯', 'B♯']);
  });

  it('uses each letter once, altering only the signature notes', () => {
    for (let fifths = -7; fifths <= 7; fifths++) {
      for (const key of [major(fifths), minor(fifths)]) {
        const notes = scaleNotes(key).map(spellNote);
        expect(new Set(notes.map((note) => note[0])).size).toBe(7);
        const altered = notes.filter((note) => note.length > 1).sort();
        expect(altered).toEqual(signatureNotes(key).map(spellNote).sort());
      }
    }
  });

  it('describes a signature in words', () => {
    expect(describeSignature(minor(-3))).toBe('3 flats: B♭ E♭ A♭');
    expect(describeSignature(major(1))).toBe('1 sharp: F♯');
    expect(describeSignature(major(0))).toBe('No sharps or flats');
  });

  it('pairs each key with its relative', () => {
    expect(keyName(relativeKey(major(1)))).toBe('E minor');
    expect(keyName(relativeKey(minor(-3)))).toBe('E♭ major');
  });
});

describe('diatonic chords', () => {
  it('lists a major key from I to vii°', () => {
    expect(numerals(major(1))).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
    expect(names(major(1))).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯°']);
    expect(names(major(-2))).toEqual(['B♭', 'Cm', 'Dm', 'E♭', 'F', 'Gm', 'A°']);
  });

  it('spells the keys at the edge of the circle', () => {
    expect(names(major(-6))).toEqual(['G♭', 'A♭m', 'B♭m', 'C♭', 'D♭', 'E♭m', 'F°']);
    expect(names(major(7))).toEqual(['C♯', 'D♯m', 'E♯m', 'F♯', 'G♯', 'A♯m', 'B♯°']);
    expect(names(minor(-7))).toEqual(['A♭m', 'B♭°', 'C♭', 'D♭m', 'E♭m', 'F♭', 'G♭']);
  });

  it('lists a natural minor key from i to VII', () => {
    expect(numerals(minor(1))).toEqual(['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']);
    expect(names(minor(1))).toEqual(['Em', 'F♯°', 'G', 'Am', 'Bm', 'C', 'D']);
  });

  it('places each chord in the relative major, for its mode', () => {
    expect(diatonicChords(minor(1)).map((chord) => chord.parentDegree)).toEqual([
      5, 6, 0, 1, 2, 3, 4,
    ]);
    expect(diatonicChords(major(1)).map((chord) => chord.parentDegree)).toEqual([
      0, 1, 2, 3, 4, 5, 6,
    ]);
  });
});

describe('stepping around the circle', () => {
  it('runs sharpward to C♯, then on to A♭', () => {
    expect(keyName(stepKey(major(6), 1))).toBe('C♯ major');
    expect(keyName(stepKey(major(7), 1))).toBe('A♭ major');
    expect(keyName(stepKey(minor(7), 1))).toBe('F minor');
  });

  it('runs flatward to C♭, then on to E', () => {
    expect(keyName(stepKey(major(-6), -1))).toBe('C♭ major');
    expect(keyName(stepKey(major(-7), -1))).toBe('E major');
    expect(keyName(stepKey(minor(-7), -1))).toBe('C♯ minor');
  });

  it('comes back to C after twelve steps either way', () => {
    let up = major(0);
    let down = major(0);
    for (let i = 0; i < 12; i++) {
      up = stepKey(up, 1);
      down = stepKey(down, -1);
    }
    expect(up).toEqual(major(0));
    expect(down).toEqual(major(0));
  });
});

describe('links', () => {
  const decode = (query: string) => keyName(decodeKey(new URLSearchParams(query)));

  it('round-trips all 30 keys', () => {
    for (let fifths = -7; fifths <= 7; fifths++) {
      for (const key of [major(fifths), minor(fifths)]) {
        expect(decodeKey(encodeKey(key))).toEqual(key);
      }
    }
  });

  it('leaves C and major out of the link', () => {
    expect(encodeKey(major(0)).toString()).toBe('');
    expect(encodeKey(minor(-3)).toString()).toBe('q=minor');
    expect(encodeKey(minor(-6)).toString()).toBe('key=Eb&q=minor');
    expect(encodeKey(major(6)).toString()).toBe('key=F%23');
  });

  it('accepts every way a note is written', () => {
    expect(decode('key=Gb')).toBe('G♭ major');
    expect(decode('key=g♭')).toBe('G♭ major');
    expect(decode('key=F%23')).toBe('F♯ major');
    expect(decode('key=Fs')).toBe('F♯ major');
    expect(decode('key=d%E2%99%AF&q=minor')).toBe('D♯ minor');
  });

  it('snaps a spelling no key uses to its enharmonic key', () => {
    expect(decode('key=G%23')).toBe('A♭ major');
    expect(decode('key=Fb')).toBe('E major');
    expect(decode('key=Db&q=minor')).toBe('C♯ minor');
  });

  it('falls back to C and major for anything unrecognised', () => {
    expect(decode('')).toBe('C major');
    expect(decode('key=H&q=nonsense')).toBe('C major');
    expect(decode('key=Cbb')).toBe('C major');
    expect(decode('q=minor')).toBe('C minor');
  });
});
