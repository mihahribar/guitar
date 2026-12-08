import { describe, expect, it } from 'vitest';
import { parseRoot } from '@/shared/utils/urlParams';
import { chordInKey, DEGREES, KEY_NAMES, MAJOR_SCALE, spellScale } from './harmony';

/** Semitones above the degree's note for each third stacked from the scale */
function stackedThirds(degree: number, notes: number): number[] {
  const i = degree - 1;
  return Array.from({ length: notes }, (_, k) => {
    const step = MAJOR_SCALE[(i + 2 * k) % 7];
    return (step - MAJOR_SCALE[i] + 12) % 12;
  });
}

describe('chordInKey', () => {
  it.each(DEGREES)('degree %i triad is the scale stacked in thirds', (degree) => {
    expect([...chordInKey(0, degree, 'triads').info.intervals]).toEqual(stackedThirds(degree, 3));
  });

  it.each(DEGREES)('degree %i seventh chord is the scale stacked in thirds', (degree) => {
    expect([...chordInKey(0, degree, 'sevenths').info.intervals]).toEqual(stackedThirds(degree, 4));
  });

  it('names every chord of C major', () => {
    expect(DEGREES.map((d) => chordInKey(0, d, 'triads').name)).toEqual([
      'C',
      'Dm',
      'Em',
      'F',
      'G',
      'Am',
      'B°',
    ]);
    expect(DEGREES.map((d) => chordInKey(0, d, 'sevenths').numeral)).toEqual([
      'Imaj7',
      'ii7',
      'iii7',
      'IVmaj7',
      'V7',
      'vi7',
      'viiø7',
    ]);
  });

  it('spells ii-V-I in Bb with flats', () => {
    const names = [2, 5, 1].map((d) => chordInKey(10, d as 2 | 5 | 1, 'sevenths').name);
    expect(names).toEqual(['Cm7', 'F7', 'Bbmaj7']);
  });

  it('spells the IV of F as Bb, not A#', () => {
    const iv = chordInKey(5, 4, 'triads');
    expect(iv.name).toBe('Bb');
    expect(iv.root).toBe(10);
  });

  it('gives F# major an E#° on vii', () => {
    expect(chordInKey(6, 7, 'triads').name).toBe('E#°');
  });
});

describe('spellScale', () => {
  it.each(KEY_NAMES.map((name, key) => [name, key] as const))(
    '%s major uses each letter once with no double accidentals',
    (name, key) => {
      const notes = spellScale(key);
      expect(notes[0]).toBe(name);
      expect(new Set(notes.map((n) => n[0])).size).toBe(7);
      expect(notes.some((n) => /##|bb/.test(n))).toBe(false);
      expect(notes.map(parseRoot)).toEqual(MAJOR_SCALE.map((step) => (key + step) % 12));
    }
  );

  it('spells F and D major as in a book', () => {
    expect(spellScale(5)).toEqual(['F', 'G', 'A', 'Bb', 'C', 'D', 'E']);
    expect(spellScale(2)).toEqual(['D', 'E', 'F#', 'G', 'A', 'B', 'C#']);
  });
});
