import { describe, expect, it } from 'vitest';
import { decodeKey, noteParam, scaleNotes, type KeyMode } from '@/shared/utils/keys';
import { parseRoot } from '@/shared/utils/urlParams';
import type { Degree } from '../types';
import { KEY_NAMES } from '@/shared/utils/keys';
import { chordInKey, DEGREES, PRESETS, SCALES, spellScale } from './harmony';

/** Harmonic minor: natural minor with its 7th raised, the scale minor keys take V from */
const HARMONIC_MINOR = [0, 2, 3, 5, 7, 8, 11];

/** Semitones above the degree's note for each third stacked from the scale */
function stackedThirds(scale: readonly number[], degree: number, notes: number): number[] {
  const i = degree - 1;
  return Array.from({ length: notes }, (_, k) => (scale[(i + 2 * k) % 7] - scale[i] + 12) % 12);
}

/** The scale each chord is stacked from: the key's own, except harmonic minor for V in minor */
const scaleFor = (mode: KeyMode, degree: Degree) =>
  mode === 'minor' && degree === 5 ? HARMONIC_MINOR : SCALES[mode];

const MODES: readonly KeyMode[] = ['major', 'minor'];
const EVERY_CHORD = MODES.flatMap((mode) => DEGREES.map((degree) => [mode, degree] as const));

describe('chordInKey', () => {
  it.each(EVERY_CHORD)('%s degree %i triad is the scale stacked in thirds', (mode, degree) => {
    expect([...chordInKey(0, mode, degree, 'triads').info.intervals]).toEqual(
      stackedThirds(scaleFor(mode, degree), degree, 3)
    );
  });

  it.each(EVERY_CHORD)(
    '%s degree %i seventh chord is the scale stacked in thirds',
    (mode, degree) => {
      expect([...chordInKey(0, mode, degree, 'sevenths').info.intervals]).toEqual(
        stackedThirds(scaleFor(mode, degree), degree, 4)
      );
    }
  );

  it('names every chord of C major', () => {
    expect(DEGREES.map((d) => chordInKey(0, 'major', d, 'triads').name)).toEqual([
      'C',
      'Dm',
      'Em',
      'F',
      'G',
      'Am',
      'B°',
    ]);
    expect(DEGREES.map((d) => chordInKey(0, 'major', d, 'sevenths').numeral)).toEqual([
      'Imaj7',
      'ii7',
      'iii7',
      'IVmaj7',
      'V7',
      'vi7',
      'viiø7',
    ]);
  });

  it('names every chord of A minor, with a major V', () => {
    expect(DEGREES.map((d) => chordInKey(9, 'minor', d, 'triads').name)).toEqual([
      'Am',
      'B°',
      'C',
      'Dm',
      'E',
      'F',
      'G',
    ]);
    expect(DEGREES.map((d) => chordInKey(9, 'minor', d, 'triads').numeral)).toEqual([
      'i',
      'ii°',
      'III',
      'iv',
      'V',
      'VI',
      'VII',
    ]);
    expect(DEGREES.map((d) => chordInKey(9, 'minor', d, 'sevenths').name)).toEqual([
      'Am7',
      'Bm7♭5',
      'Cmaj7',
      'Dm7',
      'E7',
      'Fmaj7',
      'G7',
    ]);
  });

  it('spells ii-V-I in Bb with flats', () => {
    const names = [2, 5, 1].map((d) => chordInKey(10, 'major', d as Degree, 'sevenths').name);
    expect(names).toEqual(['Cm7', 'F7', 'B♭maj7']);
  });

  it('spells the IV of F as Bb, not A#', () => {
    const iv = chordInKey(5, 'major', 4, 'triads');
    expect(iv.name).toBe('B♭');
    expect(iv.root).toBe(10);
  });

  it('gives F# major an E#° on vii', () => {
    expect(chordInKey(6, 'major', 7, 'triads').name).toBe('E♯°');
  });

  it('spells C minor with flats: iv is Fm, VI is Ab, V7 is G7', () => {
    expect(chordInKey(0, 'minor', 4, 'triads').name).toBe('Fm');
    expect(chordInKey(0, 'minor', 6, 'triads').name).toBe('A♭');
    expect(chordInKey(0, 'minor', 5, 'sevenths').name).toBe('G7');
  });
});

describe('spellScale', () => {
  it.each(MODES.flatMap((mode) => KEY_NAMES[mode].map((name, key) => [name, mode, key] as const)))(
    '%s %s uses each letter once with no double accidentals',
    (name, mode, key) => {
      const notes = spellScale(key, mode);
      expect(notes[0]).toBe(name);
      expect(new Set(notes.map((n) => n[0])).size).toBe(7);
      expect(notes.some((n) => /##|bb/.test(n))).toBe(false);
      expect(notes.map(parseRoot)).toEqual(SCALES[mode].map((step) => (key + step) % 12));
    }
  );

  it('spells F and D major and D and G# minor as in a book', () => {
    expect(spellScale(5, 'major')).toEqual(['F', 'G', 'A', 'Bb', 'C', 'D', 'E']);
    expect(spellScale(2, 'major')).toEqual(['D', 'E', 'F#', 'G', 'A', 'B', 'C#']);
    expect(spellScale(2, 'minor')).toEqual(['D', 'E', 'F', 'G', 'A', 'Bb', 'C']);
    expect(spellScale(8, 'minor')).toEqual(['G#', 'A#', 'B', 'C#', 'D#', 'E', 'F#']);
  });
});

describe('spelling matches the shared keys module', () => {
  it('spells every scale of all 24 keys as keys.ts does', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (let key = 0; key < 12; key++) {
        const shared = decodeKey(new URLSearchParams({ key: KEY_NAMES[mode][key], q: mode }));
        expect(scaleNotes(shared).map(noteParam), `${KEY_NAMES[mode][key]} ${mode}`).toEqual(
          spellScale(key, mode)
        );
      }
    }
  });
});

describe('PRESETS', () => {
  it('labels each preset with the numerals of its own mode', () => {
    MODES.forEach((mode) => {
      PRESETS[mode].forEach(({ label, degrees }) => {
        const numerals = degrees.map((d) => chordInKey(0, mode, d, 'triads').numeral);
        expect(label).toBe(numerals.join('-'));
      });
    });
  });
});
