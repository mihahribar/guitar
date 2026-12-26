import { describe, expect, it } from 'vitest';
import { SCALES } from '@/shared/constants/scales';
import {
  buildPositions,
  degreeSemitones,
  positionColorIndex,
  positionLabel,
  relationOf,
  scaleById,
  spellScale,
  type ScalePosition,
} from './scales';

const scale = (id: string) => scaleById(id)!;

/** Frets of a position per string, low E first */
function fretsByString(position: ScalePosition): number[][] {
  return [5, 4, 3, 2, 1, 0].map((stringIndex) =>
    position.notes
      .filter((note) => note.stringIndex === stringIndex)
      .map((note) => note.fret)
      .sort((a, b) => a - b)
  );
}

const A = 9;
const C = 0;

describe('degreeSemitones', () => {
  it('reads flats, sharps and plain degrees', () => {
    expect(['1', 'b3', '#4', 'b7', '7'].map(degreeSemitones)).toEqual([0, 3, 6, 10, 11]);
  });

  it('gives every scale ascending semitones inside one octave', () => {
    for (const s of SCALES) {
      const semitones = s.degrees.map(degreeSemitones);
      expect(semitones[0]).toBe(0);
      semitones.slice(1).forEach((value, i) => expect(value).toBeGreaterThan(semitones[i]));
      expect(semitones.at(-1)).toBeLessThan(12);
    }
  });
});

describe('spellScale', () => {
  it('spells one letter per degree', () => {
    expect(spellScale(6, scale('major'))).toEqual(['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯']);
    expect(spellScale(3, scale('minor'))).toEqual(['E♭', 'F', 'G♭', 'A♭', 'B♭', 'C♭', 'D♭']);
    expect(spellScale(A, scale('blues'))).toEqual(['A', 'C', 'D', 'E♭', 'E', 'G']);
  });
});

describe('buildPositions', () => {
  it('builds the A minor pentatonic box on the root at fret 5', () => {
    const box = buildPositions(A, scale('minor-pentatonic'), 'nps').find(
      (p) => p.id === '0' && p.startFret === 5
    )!;
    expect(fretsByString(box)).toEqual([
      [5, 8],
      [5, 7],
      [5, 7],
      [5, 7],
      [5, 8],
      [5, 8],
    ]);
  });

  it('adds the blues ♭5 inside the box: A string 6 and G string 8', () => {
    const box = buildPositions(A, scale('blues'), 'nps').find(
      (p) => p.id === '0' && p.startFret === 5
    )!;
    expect(fretsByString(box)).toEqual([
      [5, 8],
      [5, 6, 7],
      [5, 7],
      [5, 7, 8],
      [5, 8],
      [5, 8],
    ]);
  });

  it('shifts the 3NPS C major box across G and B', () => {
    const box = buildPositions(C, scale('major'), 'nps').find(
      (p) => p.id === '0' && p.startFret === 8
    )!;
    expect(fretsByString(box)).toEqual([
      [8, 10, 12],
      [8, 10, 12],
      [9, 10, 12],
      [9, 10, 12],
      [10, 12, 13],
      [10, 12, 13],
    ]);
  });

  it('makes the CAGED E shape of A minor pentatonic the same box as position 1', () => {
    const caged = buildPositions(A, scale('minor-pentatonic'), 'caged').find((p) => p.id === 'E')!;
    expect(fretsByString(caged)).toEqual([
      [5, 8],
      [5, 7],
      [5, 7],
      [5, 7],
      [5, 8],
      [5, 8],
    ]);
  });

  it('keeps every note of every position on the neck and in the scale', () => {
    for (const s of SCALES) {
      for (const system of ['caged', 'nps'] as const) {
        for (let root = 0; root < 12; root++) {
          const positions = buildPositions(root, s, system);
          expect(positions.length).toBeGreaterThan(0);
          for (const p of positions) {
            for (const note of p.notes) {
              expect(note.fret).toBeGreaterThanOrEqual(0);
              expect(note.fret).toBeLessThanOrEqual(21);
              expect(note.degree).toBeGreaterThanOrEqual(0);
            }
          }
        }
      }
    }
  });
});

describe('relationOf', () => {
  it('names the parent major of a mode and the relative pentatonic', () => {
    expect(relationOf(2, scale('dorian'))).toBe('2nd mode of C major');
    expect(relationOf(A, scale('minor'))).toBe('6th mode of C major');
    expect(relationOf(A, scale('minor-pentatonic'))).toBe('Same notes as C major pentatonic');
  });
});

describe('positionLabel and positionColorIndex', () => {
  it('names a mode position after the mode it plays, in the 3NPS colours', () => {
    expect(['0', '1', '6'].map((id) => positionLabel(scale('ionian'), id, 'nps'))).toEqual([
      'Ion',
      'Dor',
      'Loc',
    ]);
    // A minor starts on the Aeolian box, then wraps round to Ionian
    expect(['0', '1', '2'].map((id) => positionLabel(scale('minor'), id, 'nps'))).toEqual([
      'Aeo',
      'Loc',
      'Ion',
    ]);
    expect(positionColorIndex(scale('minor'), '0', 'nps')).toBe(5);
  });

  it('numbers other scales and keeps CAGED letters', () => {
    expect(positionLabel(scale('minor-pentatonic'), '1', 'nps')).toBe('2');
    expect(positionColorIndex(scale('minor-pentatonic'), '1', 'nps')).toBe(1);
    expect(positionLabel(scale('dorian'), 'E', 'caged')).toBe('E');
    expect(positionColorIndex(scale('dorian'), 'E', 'caged')).toBe(3);
  });
});
