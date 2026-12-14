import { describe, it, expect } from 'vitest';
import { coverageMap, nearest } from '@/shared/utils/fretPositions';
import { getNoteAtFret } from '@/shared/utils/musicTheory';
import type { StringIndex } from '@/shared/types/core';
import { MAJOR_SCALE_STEPS } from '@/shared/constants/fretboard';
import type { ModeDegree, NpsPattern } from '../types';
import { buildPattern, buildSequence, visiblePatterns } from './threeNps';
import {
  createInitialThreeNpsState,
  decodeThreeNps,
  encodeThreeNps,
  threeNpsReducer,
} from '../hooks/useThreeNpsState';

const C = 0;
const C_MAJOR = MAJOR_SCALE_STEPS.map((s) => (C + s) % 12);

/** Frets per string relative to the pattern's lowest fret, low string first */
function relativeShape(pattern: NpsPattern): number[][] {
  const min = Math.min(...pattern.notes.map((n) => n.fret));
  const byString = new Map<number, number[]>();
  for (const n of pattern.notes) {
    byString.set(n.stringIndex, [...(byString.get(n.stringIndex) ?? []), n.fret - min]);
  }
  return [...byString.entries()].sort((a, b) => b[0] - a[0]).map(([, frets]) => frets);
}

function dominoOnPair(degree: ModeDegree, lowString: StringIndex): NpsPattern {
  const pattern = nearest(
    buildSequence(C, { kind: 'pair', lowString }).filter((p) => p.degree === degree),
    (p) => p.startFret,
    0
  );
  if (!pattern) throw new Error('no pattern');
  return pattern;
}

describe('3NPS dominoes (handout shapes)', () => {
  // [low string, high string] fret offsets, as drawn on the handout
  const expected: Record<ModeDegree, number[][]> = {
    0: [
      [0, 2, 4],
      [0, 2, 4],
    ], // Ionian
    1: [
      [0, 2, 3],
      [0, 2, 4],
    ], // Dorian
    2: [
      [0, 1, 3],
      [0, 2, 3],
    ], // Phrygian
    3: [
      [0, 2, 4],
      [1, 2, 4],
    ], // Lydian
    4: [
      [0, 2, 4],
      [0, 2, 4],
    ], // Mixolydian
    5: [
      [0, 2, 3],
      [0, 2, 3],
    ], // Aeolian
    6: [
      [0, 1, 3],
      [0, 1, 3],
    ], // Locrian
  };

  it.each(Object.entries(expected))('mode %s matches the handout on strings 6–5', (d, shape) => {
    expect(relativeShape(dominoOnPair(Number(d) as ModeDegree, 5))).toEqual(shape);
  });

  it('shifts the upper string up one fret on the G–B pair', () => {
    const shape = relativeShape(dominoOnPair(0, 2));
    expect(shape).toEqual([
      [0, 2, 4],
      [1, 3, 5],
    ]);
  });

  it('places C Ionian on strings 6–5 at fret 8', () => {
    const ionian = dominoOnPair(0, 5);
    expect(ionian.startFret).toBe(8);
    expect(ionian.notes.map((n) => [n.stringIndex, n.fret])).toEqual([
      [5, 8],
      [5, 10],
      [5, 12],
      [4, 8],
      [4, 10],
      [4, 12],
    ]);
  });
});

describe('buildPattern', () => {
  it('builds a full 6-string position with 3 in-scale notes per string', () => {
    const pattern = buildPattern(C, 0, 5, 6, 8);
    expect(pattern.notes).toHaveLength(18);
    for (let s = 0; s <= 5; s++) {
      expect(pattern.notes.filter((n) => n.stringIndex === s)).toHaveLength(3);
    }
    for (const n of pattern.notes) {
      expect(C_MAJOR).toContain(getNoteAtFret(n.stringIndex, n.fret));
      expect(getNoteAtFret(n.stringIndex, n.fret)).toBe(n.pitchClass);
    }
  });
});

describe('buildSequence', () => {
  it.each([
    { kind: 'pair', lowString: 5 },
    { kind: 'pair', lowString: 2 },
    { kind: 'all' },
  ] as const)('is sorted, in range and cycles modes in order (%o)', (scope) => {
    for (let root = 0; root < 12; root++) {
      const sequence = buildSequence(root, scope);
      expect(sequence.length).toBeGreaterThanOrEqual(7);
      for (let i = 1; i < sequence.length; i++) {
        expect(sequence[i].startFret).toBeGreaterThan(sequence[i - 1].startFret);
        expect(sequence[i].degree).toBe((sequence[i - 1].degree + 1) % 7);
      }
      for (const pattern of sequence) {
        for (const n of pattern.notes) {
          expect(n.fret).toBeGreaterThanOrEqual(0);
          expect(n.fret).toBeLessThanOrEqual(21);
        }
      }
    }
  });
});

describe('coverageMap', () => {
  it('collects every mode covering a position', () => {
    const map = coverageMap(buildSequence(C, { kind: 'pair', lowString: 5 }), (p) => p.degree);
    // E on low E string fret 12 belongs to Ionian (3rd), Dorian (2nd), Phrygian (1st)
    expect(map.get('5-12')).toEqual([0, 1, 2]);
  });
});

describe('visiblePatterns', () => {
  const sequence = buildSequence(C, { kind: 'pair', lowString: 5 });
  const starts = (patterns: NpsPattern[]) => patterns.map((p) => [p.degree, p.startFret]);

  it('shows the nearest pattern of every selected mode', () => {
    // C Ionian sits at fret 8, D Dorian right above it at fret 10
    expect(starts(visiblePatterns(sequence, [0, 1], 8, false))).toEqual([
      [0, 8],
      [1, 10],
    ]);
  });

  it('shows every occurrence of the selected modes on the whole neck', () => {
    expect(starts(visiblePatterns(sequence, [2], 0, true))).toEqual([
      [2, 0],
      [2, 12],
    ]);
  });

  it('draws each selected mode in its own colour, splitting shared notes', () => {
    const map = coverageMap(visiblePatterns(sequence, [0, 1], 8, false), (p) => p.degree);
    // Ionian-only note on the low E at fret 8
    expect(map.get('5-8')).toEqual([0]);
    // Fret 10 belongs to both dominoes
    expect(map.get('5-10')).toEqual([0, 1]);
  });
});

describe('threeNpsReducer', () => {
  it('starts on Ionian alone at its lowest position', () => {
    const state = createInitialThreeNpsState(C);
    expect(state.degrees).toEqual([0]);
    expect(state.anchorFret).toBe(8);
  });

  it('steps up the neck and wraps around', () => {
    let state = createInitialThreeNpsState(C);
    state = threeNpsReducer(state, { type: 'NEXT' });
    expect([state.degrees, state.anchorFret]).toEqual([[1], 10]);

    const sequence = buildSequence(C, { kind: 'pair', lowString: 5 });
    for (let i = 0; i < sequence.length; i++) state = threeNpsReducer(state, { type: 'NEXT' });
    expect([state.degrees, state.anchorFret]).toEqual([[1], 10]);

    state = threeNpsReducer(createInitialThreeNpsState(C), { type: 'PREVIOUS' });
    expect([state.degrees, state.anchorFret]).toEqual([[6], 7]);
  });

  it('adds and removes modes, never emptying the selection', () => {
    let state = threeNpsReducer(createInitialThreeNpsState(C), {
      type: 'TOGGLE_MODE',
      payload: 3,
    });
    expect(state.degrees).toEqual([0, 3]);

    state = threeNpsReducer(state, { type: 'TOGGLE_MODE', payload: 0 });
    expect(state.degrees).toEqual([3]);

    // The last remaining mode stays put
    expect(threeNpsReducer(state, { type: 'TOGGLE_MODE', payload: 3 })).toBe(state);
  });

  it('walks a multi-mode selection up the neck as a group', () => {
    let state = threeNpsReducer(createInitialThreeNpsState(C), {
      type: 'TOGGLE_MODE',
      payload: 1,
    });
    expect([state.degrees, state.anchorFret]).toEqual([[0, 1], 8]);

    state = threeNpsReducer(state, { type: 'NEXT' });
    expect([state.degrees, state.anchorFret]).toEqual([[1, 2], 10]);

    state = threeNpsReducer(state, { type: 'PREVIOUS' });
    expect([state.degrees, state.anchorFret]).toEqual([[0, 1], 8]);
  });

  it('selects every mode and collapses back to the one at the anchor', () => {
    const single = createInitialThreeNpsState(C);
    const all = threeNpsReducer(single, { type: 'TOGGLE_ALL_MODES' });
    expect(all.degrees).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(threeNpsReducer(all, { type: 'TOGGLE_ALL_MODES' }).degrees).toEqual([0]);
  });

  it('shows one mode on its own', () => {
    const all = threeNpsReducer(createInitialThreeNpsState(C), { type: 'TOGGLE_ALL_MODES' });
    const solo = threeNpsReducer(all, { type: 'SOLO_MODE', payload: 4 });
    expect(solo.degrees).toEqual([4]);
    // G Mixolydian on the low E: fret 3 or 15 — fret 3 is closer to the anchor at 8
    expect(solo.anchorFret).toBe(3);
  });

  it('keeps the selection near the same fret when changing string pair', () => {
    const state = threeNpsReducer(createInitialThreeNpsState(C), { type: 'PAIR_UP' });
    expect(state.lowString).toBe(4);
    expect(state.degrees).toEqual([0]);
    // C on the A string: fret 3 or 15 — fret 3 is closer to 8
    expect(state.anchorFret).toBe(3);
  });

  it('clamps string pair changes at the edges', () => {
    const lowest = createInitialThreeNpsState(C);
    expect(threeNpsReducer(lowest, { type: 'PAIR_DOWN' })).toBe(lowest);
  });

  it('keeps the selected modes when the root changes', () => {
    let state = threeNpsReducer(createInitialThreeNpsState(C), { type: 'NEXT' });
    state = threeNpsReducer(state, { type: 'SET_ROOT', payload: 7 });
    expect(state.degrees).toEqual([1]);
    // A Dorian, the second degree of G major, on the low E string
    expect(state.anchorFret).toBe(5);
  });
});

describe('3NPS URL settings', () => {
  const initial = createInitialThreeNpsState(C);
  const decode = (query: string) => decodeThreeNps(new URLSearchParams(query));

  it('leaves the defaults out of the link', () => {
    expect(encodeThreeNps(initial).toString()).toBe('');
    expect(decode('')).toEqual(initial);
  });

  it('writes modes by name and the pair by its low string number', () => {
    let state = threeNpsReducer(initial, { type: 'TOGGLE_MODE', payload: 3 });
    state = threeNpsReducer(state, { type: 'PAIR_UP' });
    const params = encodeThreeNps(state);
    expect(params.get('modes')).toBe('ionian,lydian');
    expect(params.get('pair')).toBe('5');
    expect(decodeThreeNps(params)).toEqual(state);
  });

  it('opens a new key at its lowest position without an `at`', () => {
    expect(encodeThreeNps(createInitialThreeNpsState(7)).toString()).toBe('key=G');
    expect(decode('key=G')).toEqual(createInitialThreeNpsState(7));
  });

  it('round-trips every root, string pair, scope and walk step', () => {
    for (let root = 0; root < 12; root++) {
      for (const pair of [5, 4, 3, 2, 1] as StringIndex[]) {
        for (const allStrings of [false, true]) {
          let state = threeNpsReducer(createInitialThreeNpsState(root), {
            type: 'SET_STRING_PAIR',
            payload: pair,
          });
          if (allStrings) state = threeNpsReducer(state, { type: 'TOGGLE_ALL_STRINGS' });
          state = threeNpsReducer(state, { type: 'TOGGLE_MODE', payload: 2 });
          for (let step = 0; step < 8; step++) {
            expect(decodeThreeNps(encodeThreeNps(state))).toEqual(state);
            state = threeNpsReducer(state, { type: 'NEXT' });
          }
        }
      }
    }
  });

  it('falls back to the defaults for junk', () => {
    expect(decode('key=Q&modes=blues&pair=1&strings=some&at=x&neck=on')).toEqual(initial);
  });
});

describe('3NPS on a longer neck', () => {
  it('reads `at` past a 21-fret neck as its last fret, then snaps to a real pattern', () => {
    const params = new URLSearchParams('modes=ionian&at=23');
    // C Ionian on the low E pair sits at 8 and 20; 20 is past a 21-fret neck's reach
    expect(decodeThreeNps(params, 21).anchorFret).toBe(8);
    expect(decodeThreeNps(params, 24).anchorFret).toBe(20);
  });

  it('re-anchors to the nearest pattern left when the neck gets shorter', () => {
    const state = decodeThreeNps(new URLSearchParams('modes=ionian&at=20'), 24);
    const shorter = threeNpsReducer(state, { type: 'SET_FRET_COUNT', payload: 21 });
    expect(shorter).toMatchObject({ fretCount: 21, anchorFret: 8 });
  });

  it('walks up to the new top pattern on a 24-fret neck', () => {
    let state = decodeThreeNps(new URLSearchParams('modes=locrian&at=19'), 24);
    expect(state.anchorFret).toBe(19);
    state = threeNpsReducer(state, { type: 'NEXT' });
    expect(state).toMatchObject({ degrees: [0], anchorFret: 20 });
  });
});
