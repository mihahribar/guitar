import { describe, expect, it } from 'vitest';
import { diatonicChords, spellNote } from '@/shared/utils/keys';
import { degreeName, triadNotes } from './degrees';

describe('degreeName', () => {
  it('names the seventh by mode', () => {
    expect(degreeName(0, 'major')).toBe('Tonic');
    expect(degreeName(4, 'minor')).toBe('Dominant');
    expect(degreeName(6, 'major')).toBe('Leading tone');
    expect(degreeName(6, 'minor')).toBe('Subtonic');
  });
});

describe('triadNotes', () => {
  const spell = (notes: number[]) => notes.map(spellNote).join(' ');

  it('stacks thirds from the chord root and wraps past the seventh', () => {
    const cMajor = diatonicChords({ fifths: 0, mode: 'major' });
    expect(spell(triadNotes(cMajor, 1))).toBe('D F A');
    expect(spell(triadNotes(cMajor, 6))).toBe('B D F');
  });

  it('keeps the key spelling', () => {
    const ebMinor = diatonicChords({ fifths: -6, mode: 'minor' });
    expect(spell(triadNotes(ebMinor, 0))).toBe('E♭ G♭ B♭');
    expect(spell(triadNotes(ebMinor, 1))).toBe('F A♭ C♭');
  });
});
