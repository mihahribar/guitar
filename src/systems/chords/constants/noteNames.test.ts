import { describe, it, expect } from 'vitest';
import { CHORD_NOTE_NAMES } from './noteNames';

describe('CHORD_NOTE_NAMES', () => {
  it('spells black-key roots the way chord charts do', () => {
    expect(CHORD_NOTE_NAMES).toEqual([
      'C',
      'C#',
      'D',
      'Eb',
      'E',
      'F',
      'F#',
      'G',
      'Ab',
      'A',
      'Bb',
      'B',
    ]);
  });
});
