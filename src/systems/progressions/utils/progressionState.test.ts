import { describe, expect, it } from 'vitest';
import type { Degree } from '../types';
import {
  decodeProgression,
  encodeProgression,
  firstChordSequence,
  initialProgression,
  MAX_CHORDS,
  progressionReducer,
  type ProgressionAction,
  type ProgressionState,
} from './progressionState';

const run = (state: ProgressionState, ...actions: ProgressionAction[]) =>
  actions.reduce(progressionReducer, state);

const decode = (query: string) => decodeProgression(new URLSearchParams(query));
const encode = (state: ProgressionState) => encodeProgression(state).toString();

describe('initialProgression', () => {
  it('opens on ii-V-I in C, triads on D-G-B, first chord at its lowest spot', () => {
    const state = initialProgression();
    expect(state).toMatchObject({ key: 0, family: 'triads', degrees: [2, 5, 1], stringSet: 'DGB' });
    expect(state.startFret).toBe(firstChordSequence(state)[0].position);
  });
});

describe('progressionReducer', () => {
  it('steps through the chords, wrapping at both ends', () => {
    const state = initialProgression();
    expect(run(state, { type: 'NEXT_CHORD' }).step).toBe(1);
    expect(run(state, { type: 'PREVIOUS_CHORD' }).step).toBe(2);
    expect(
      run(state, { type: 'NEXT_CHORD' }, { type: 'NEXT_CHORD' }, { type: 'NEXT_CHORD' }).step
    ).toBe(0);
    expect(run(state, { type: 'GO_TO_CHORD', payload: 2 }).step).toBe(2);
    expect(run(state, { type: 'GO_TO_CHORD', payload: 3 }).step).toBe(0);
  });

  it('walks the first chord through every voicing on the set and wraps', () => {
    const state = initialProgression();
    const positions = firstChordSequence(state).map((voicing) => voicing.position);
    let walked = state;
    const visited = positions.map(() => {
      const fret = walked.startFret;
      walked = run(walked, { type: 'FIRST_NEXT' });
      return fret;
    });
    expect(visited).toEqual(positions);
    expect(walked.startFret).toBe(positions[0]);
    expect(run(state, { type: 'FIRST_PREVIOUS' }).startFret).toBe(positions[positions.length - 1]);
  });

  it('keeps the first chord near the same fret when the key changes', () => {
    const state = run(initialProgression(), { type: 'FIRST_NEXT' }, { type: 'FIRST_NEXT' });
    const moved = run(state, { type: 'SET_KEY', payload: 2 });
    const positions = firstChordSequence(moved).map((voicing) => voicing.position);
    expect(positions).toContain(moved.startFret);
    for (const position of positions) {
      expect(Math.abs(moved.startFret - state.startFret)).toBeLessThanOrEqual(
        Math.abs(position - state.startFret)
      );
    }
  });

  it('resets the string set to the family default when switching to 7ths', () => {
    const state = run(initialProgression(), { type: 'SET_FAMILY', payload: 'sevenths' });
    expect(state.stringSet).toBe('adgb');
    expect(firstChordSequence(state).map((v) => v.position)).toContain(state.startFret);
  });

  it('moves string sets one step and stops at the ends', () => {
    const state = initialProgression();
    expect(run(state, { type: 'SETS_UP' }).stringSet).toBe('GBE');
    expect(run(state, { type: 'SETS_UP' }, { type: 'SETS_UP' }).stringSet).toBe('GBE');
    expect(
      run(state, { type: 'SETS_DOWN' }, { type: 'SETS_DOWN' }, { type: 'SETS_DOWN' }).stringSet
    ).toBe('EAD');
    expect(run(state, { type: 'SET_STRING_SET', payload: 'adgb' })).toBe(state);
  });

  it('builds a progression from scratch, repeats included, up to 8 chords', () => {
    let state = run(initialProgression(), { type: 'NEXT_CHORD' }, { type: 'CLEAR' });
    expect(state).toMatchObject({ degrees: [], step: 0 });
    state = run(
      state,
      ...([1, 1, 4, 5] as Degree[]).map((d) => ({ type: 'APPEND_DEGREE', payload: d }) as const)
    );
    expect(state.degrees).toEqual([1, 1, 4, 5]);
    expect(firstChordSequence(state).map((v) => v.position)).toContain(state.startFret);
    state = run(
      state,
      ...Array.from({ length: 10 }, () => ({ type: 'APPEND_DEGREE', payload: 6 }) as const)
    );
    expect(state.degrees).toHaveLength(MAX_CHORDS);
  });

  it('keeps the step on a real chord when the last one is removed', () => {
    const state = run(
      initialProgression(),
      { type: 'GO_TO_CHORD', payload: 2 },
      { type: 'REMOVE_AT', payload: 2 }
    );
    expect(state).toMatchObject({ degrees: [2, 5], step: 1 });
    expect(
      run(
        state,
        { type: 'REMOVE_AT', payload: 1 },
        { type: 'REMOVE_AT', payload: 0 },
        { type: 'REMOVE_AT', payload: 0 }
      )
    ).toMatchObject({
      degrees: [],
      step: 0,
    });
  });

  it('keeps the chord on the neck when an earlier chord is removed', () => {
    const state = run(
      initialProgression(),
      { type: 'GO_TO_CHORD', payload: 2 },
      { type: 'REMOVE_AT', payload: 0 }
    );
    expect(state).toMatchObject({ degrees: [5, 1], step: 1 });
    // G is now the first chord, so the start moves to one of its voicings
    expect(firstChordSequence(state).map((v) => v.position)).toContain(state.startFret);
  });

  it('ignores removing a chord that is not there', () => {
    const state = initialProgression();
    expect(run(state, { type: 'REMOVE_AT', payload: 3 })).toBe(state);
    expect(run(state, { type: 'REMOVE_AT', payload: -1 })).toBe(state);
  });

  it('moves a chord, and the chord on the neck stays on the neck', () => {
    const at = (step: number, from: number, to: number) =>
      run(
        initialProgression(),
        { type: 'GO_TO_CHORD', payload: step },
        { type: 'MOVE_CHORD', payload: { from, to } }
      );
    // ii-V-I: moving ii to the end gives V-I-ii
    expect(at(0, 0, 2)).toMatchObject({ degrees: [5, 1, 2], step: 2 });
    expect(at(1, 0, 2)).toMatchObject({ step: 0 });
    expect(at(2, 0, 2)).toMatchObject({ step: 1 });
    // ...and moving I to the front gives I-ii-V
    expect(at(0, 2, 0)).toMatchObject({ degrees: [1, 2, 5], step: 1 });
    expect(at(2, 2, 0)).toMatchObject({ step: 0 });
    const moved = at(0, 2, 0);
    expect(firstChordSequence(moved).map((v) => v.position)).toContain(moved.startFret);
  });

  it('ignores a move out of range or onto itself', () => {
    const state = initialProgression();
    expect(run(state, { type: 'MOVE_CHORD', payload: { from: 1, to: 1 } })).toBe(state);
    expect(run(state, { type: 'MOVE_CHORD', payload: { from: 0, to: 3 } })).toBe(state);
  });

  it('starts a preset on its first chord', () => {
    const state = run(
      initialProgression(),
      { type: 'NEXT_CHORD' },
      { type: 'SET_PROGRESSION', payload: [1, 6, 4, 5] }
    );
    expect(state).toMatchObject({ degrees: [1, 6, 4, 5], step: 0 });
  });

  it('keeps the degrees and the place of the first chord when the key turns minor', () => {
    const major = initialProgression(9);
    const minor = run(major, { type: 'SET_MODE', payload: 'minor' });
    expect(minor).toMatchObject({ key: 9, mode: 'minor', degrees: [2, 5, 1] });
    const positions = firstChordSequence(minor).map((v) => v.position);
    expect(positions).toContain(minor.startFret);
    expect(Math.abs(minor.startFret - major.startFret)).toBeLessThanOrEqual(
      Math.min(...positions.map((p) => Math.abs(p - major.startFret)))
    );
  });
});

describe('progression links', () => {
  it('leaves every default out', () => {
    expect(encode(initialProgression())).toBe('');
  });

  it('round-trips a full setup', () => {
    const state = run(
      initialProgression(),
      { type: 'SET_KEY', payload: 10 },
      { type: 'SET_FAMILY', payload: 'sevenths' },
      { type: 'SET_STRING_SET', payload: 'dgbe' },
      { type: 'SET_PROGRESSION', payload: [1, 1, 4, 5] },
      { type: 'FIRST_NEXT' }
    );
    const query = encode(state);
    expect(query).toBe(`key=Bb&chords=7&prog=1-1-4-5&set=dgbe&at=${state.startFret}`);
    expect(decode(query)).toEqual(state);
  });

  it('writes full chords as chords=full, with no string set, and keeps the position', () => {
    const triads = run(initialProgression(), { type: 'SET_PROGRESSION', payload: [1, 4, 5] });
    const atEight = run({ ...triads, startFret: 8 }, { type: 'SET_FAMILY', payload: 'chords' });
    // Switching from triads lands on the full C nearest where the triad was: the E shape at 8
    expect(atEight.startFret).toBe(8);
    const query = encode(atEight);
    expect(query).toBe('chords=full&prog=1-4-5&at=8');
    expect(decode(query)).toEqual(atEight);
    // A string set from another family falls back to the only one full chords have
    expect(decode('chords=full&set=dgb').stringSet).toBe('all');
  });

  it('writes a minor key as q=minor, spelled as minor keys are', () => {
    const state = run(
      initialProgression(8),
      { type: 'SET_MODE', payload: 'minor' },
      { type: 'SET_PROGRESSION', payload: [1, 6, 3, 7] }
    );
    const query = encode(state);
    expect(query).toBe('key=G%23&q=minor&prog=1-6-3-7');
    expect(decode(query)).toEqual(state);
    expect(decode('key=Ab&q=minor').key).toBe(8);
    expect(encode(decode('key=Ab&q=minor'))).toBe('key=G%23&q=minor');
    expect(decode('q=dorian').mode).toBe('major');
  });

  it('keeps note names in the link as notes=1, as the other neck pages do', () => {
    const state = run(initialProgression(), { type: 'TOGGLE_ALL_NOTES' });
    expect(state.showAllNotes).toBe(true);
    expect(encode(state)).toBe('notes=1');
    expect(decode('notes=1')).toEqual(state);
    expect(decode('notes=maybe').showAllNotes).toBe(false);
  });

  it('reads a sharp key as the key name and a set name in any case', () => {
    const state = decode('key=A%23&set=gbe');
    expect(state).toMatchObject({ key: 10, stringSet: 'GBE' });
    expect(encode(state)).toBe('key=Bb&set=GBE');
  });

  it('falls back to defaults for anything it does not recognise', () => {
    const defaults = initialProgression();
    expect(decode('prog=9-1').degrees).toEqual([2, 5, 1]);
    expect(decode('prog=1').degrees).toEqual([2, 5, 1]);
    expect(decode('prog=1-2-3-4-5-6-7-1-2').degrees).toEqual([2, 5, 1]);
    expect(decode('chords=5').family).toBe('triads');
    expect(decode('set=adgb').stringSet).toBe('DGB');
    expect(decode('key=H')).toEqual(defaults);
  });

  it('snaps a fret off the neck or between voicings to a real voicing', () => {
    const state = decode('at=99');
    const positions = firstChordSequence(state).map((v) => v.position);
    expect(state.startFret).toBe(positions[positions.length - 1]);
    expect(positions).toContain(decode('at=4').startFret);
  });

  it('leaves out prog and at while a draft has fewer than two chords', () => {
    const draft = run(
      initialProgression(5),
      { type: 'CLEAR' },
      { type: 'APPEND_DEGREE', payload: 4 }
    );
    expect(encode(draft)).toBe('key=F');
  });
});
