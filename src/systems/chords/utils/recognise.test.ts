import { describe, it, expect } from 'vitest';
import { recognise } from './recognise';
import type { Recognition } from './recognise';
import type { ChordShape } from '@/shared/types/chordBox';

/** Shape written low E to high E, one character per string, as chord charts write it */
function shape(written: string): ChordShape {
  return [...written].map((char) => (char === 'x' ? null : Number(char))).reverse();
}

function names(result: Recognition): string[] {
  if (result.kind !== 'chord') throw new Error(`expected a chord, got ${result.kind}`);
  return result.readings.map((reading) => reading.name);
}

const primary = (written: string) => names(recognise(shape(written)))[0];

describe('recognise', () => {
  describe('open chords', () => {
    it.each([
      ['x32010', 'C'],
      ['x02210', 'Am'],
      ['022100', 'E'],
      ['320003', 'G'],
      ['xx0232', 'D'],
    ])('%s is %s', (written, name) => {
      expect(primary(written)).toBe(name);
    });

    it('labels each string with its note and role', () => {
      const result = recognise(shape('x32010'));
      if (result.kind !== 'chord') throw new Error(result.kind);
      // Index 0 = high E
      expect(result.readings[0].labels).toEqual([
        { note: 'E', interval: '3' },
        { note: 'C', interval: 'R' },
        { note: 'G', interval: '5' },
        { note: 'E', interval: '3' },
        { note: 'C', interval: 'R' },
        null,
      ]);
    });
  });

  describe('one shape, several names', () => {
    it('names C E A C G as C6, with Am7/C as an alternative', () => {
      const all = names(recognise(shape('x32213')));
      expect(all[0]).toBe('C6');
      expect(all).toContain('Am7/C');
    });

    it('names A E G C E as Am7, with C6/A as an alternative', () => {
      const all = names(recognise(shape('x02010')));
      expect(all[0]).toBe('Am7');
      expect(all).toContain('C6/A');
    });

    it('relabels the strings for an alternative reading', () => {
      const result = recognise(shape('x32213'));
      if (result.kind !== 'chord') throw new Error(result.kind);
      const am7 = result.readings.find((reading) => reading.name === 'Am7/C');
      expect(am7?.labels[3]).toEqual({ note: 'E', interval: '5' });
      expect(am7?.labels[4]).toEqual({ note: 'C', interval: 'b3' });
    });

    it('gives a diminished 7th four readings, the bass root first', () => {
      const all = names(recognise(shape('xx1212')));
      expect(all).toEqual(['Ebdim7', 'F#dim7/Eb', 'Adim7/Eb', 'Cdim7/Eb']);
    });
  });

  describe('sevenths and extensions', () => {
    it.each([
      ['x32000', 'Cmaj7'],
      ['x3234x', 'C7#9'],
      ['x32030', 'Cadd9'],
      ['x02200', 'Asus2'],
      ['x02230', 'Asus4'],
      ['x0101x', 'Am7b5'],
    ])('%s is %s', (written, name) => {
      expect(primary(written)).toBe(name);
    });

    it('names a 7th with no 5th, counting the 5th as omitted', () => {
      const result = recognise(shape('x32310'));
      if (result.kind !== 'chord') throw new Error(result.kind);
      expect(result.readings[0]).toMatchObject({ name: 'C7', omitted: 1 });
    });

    it('names a 13 that drops its 5th, 9th and 11th', () => {
      const result = recognise(shape('x3x355'));
      if (result.kind !== 'chord') throw new Error(result.kind);
      expect(result.readings[0]).toMatchObject({ name: 'C13', omitted: 3 });
    });

    it('labels a #9 as #9, not as a minor 3rd', () => {
      const result = recognise(shape('x3234x'));
      if (result.kind !== 'chord') throw new Error(result.kind);
      expect(result.readings[0].labels[1]).toEqual({ note: 'Eb', interval: '#9' });
    });
  });

  describe('slash chords', () => {
    it.each([
      ['032010', 'C/E'],
      ['332010', 'C/G'],
    ])('%s is %s', (written, name) => {
      expect(primary(written)).toBe(name);
    });
  });

  describe('fewer than three notes', () => {
    it('names a fifth as a power chord', () => {
      expect(recognise(shape('x35xxx'))).toMatchObject({ kind: 'dyad', name: 'C5' });
    });

    it('names an inverted fifth as a slash power chord', () => {
      expect(recognise(shape('33xxxx'))).toMatchObject({ kind: 'dyad', name: 'C5/G' });
    });

    it('names any other pair as its interval', () => {
      expect(recognise(shape('x32xxx'))).toMatchObject({ kind: 'dyad', name: 'major 3rd' });
    });

    it('names a single note', () => {
      expect(recognise(shape('x3xxxx'))).toMatchObject({ kind: 'note', name: 'C' });
    });

    it('reports nothing sounding', () => {
      expect(recognise(shape('xxxxxx')).kind).toBe('empty');
    });
  });

  it('reports notes that name no chord, up from the bass', () => {
    const result = recognise(shape('x3456x'));
    expect(result).toMatchObject({ kind: 'none', pitchClasses: [0, 5, 6] });
  });

  it('spells black-key roots with flats', () => {
    expect(primary('x13331')).toBe('Bb');
  });
});
