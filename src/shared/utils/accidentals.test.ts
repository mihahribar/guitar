import { describe, expect, it } from 'vitest';
import { accidentals } from './accidentals';

describe('accidentals', () => {
  it('shows sharps and flats as glyphs', () => {
    expect(accidentals('Bb')).toBe('B♭');
    expect(accidentals('F#m7b5')).toBe('F♯m7♭5');
    expect(accidentals('Eb/G')).toBe('E♭/G');
    expect(accidentals('bb7')).toBe('♭♭7');
  });

  it('leaves naturals, the letter B and chord suffixes alone', () => {
    expect(accidentals('B')).toBe('B');
    expect(accidentals('Bmaj7')).toBe('Bmaj7');
    expect(accidentals('Cdim7')).toBe('Cdim7');
    expect(accidentals('Gsus4')).toBe('Gsus4');
    expect(accidentals('Aadd9')).toBe('Aadd9');
  });
});
