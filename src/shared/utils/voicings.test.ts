import { describe, it, expect } from 'vitest';
import { FRETBOARD_CONSTANTS, getNoteAtFret } from './musicTheory';
import { buildVoicingSequence } from './voicings';

describe('buildVoicingSequence', () => {
  // C major close triads on the D G B strings: root, third, fifth from the D string up
  const sequence = buildVoicingSequence(
    0,
    [0, 4, 7],
    { strings: [3, 2, 1], toneOrder: [0, 1, 2] },
    [0, 1, 2]
  );

  it('keeps only voicings that fit between the nut and the last fret', () => {
    expect(sequence.length).toBeGreaterThan(0);
    for (const { notes } of sequence) {
      for (const { fret } of notes) {
        expect(fret).toBeGreaterThanOrEqual(0);
        expect(fret).toBeLessThanOrEqual(FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT);
      }
    }
  });

  it('runs up the neck', () => {
    const positions = sequence.map((voicing) => voicing.position);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('puts the inversion tone in the bass: C, then E, then G', () => {
    const BASS = { 0: 0, 1: 4, 2: 7 } as const;
    for (const { inversion, notes } of sequence) {
      expect(getNoteAtFret(notes[0].stringIndex, notes[0].fret)).toBe(BASS[inversion]);
    }
    expect(new Set(sequence.map((voicing) => voicing.inversion))).toEqual(new Set([0, 1, 2]));
  });

  it('spells every note of each voicing from C major', () => {
    for (const { notes } of sequence) {
      const pitchClasses = notes.map(({ stringIndex, fret }) => getNoteAtFret(stringIndex, fret));
      expect(new Set(pitchClasses)).toEqual(new Set([0, 4, 7]));
    }
  });
});
