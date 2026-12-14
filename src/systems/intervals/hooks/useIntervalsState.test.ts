import { describe, expect, it } from 'vitest';
import {
  decodeIntervals,
  encodeIntervals,
  INITIAL_INTERVALS_STATE,
  intervalsReducer,
  type IntervalsState,
} from './useIntervalsState';

const decode = (search: string) => decodeIntervals(new URLSearchParams(search));

describe('intervalsReducer', () => {
  it('keeps at least one interval number selected', () => {
    const state = intervalsReducer(INITIAL_INTERVALS_STATE, { type: 'TOGGLE_NUMBER', payload: 3 });
    expect(state).toBe(INITIAL_INTERVALS_STATE);
  });

  it('keeps stacked numbers in chip order', () => {
    const state = intervalsReducer(
      { ...INITIAL_INTERVALS_STATE, numbers: [5] },
      { type: 'TOGGLE_NUMBER', payload: 3 }
    );
    expect(state.numbers).toEqual([3, 5]);
  });

  it('selects every number, then collapses to the lowest', () => {
    const all = intervalsReducer(
      { ...INITIAL_INTERVALS_STATE, numbers: [3, 7] },
      { type: 'TOGGLE_ALL_NUMBERS' }
    );
    expect(all.numbers).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(intervalsReducer(all, { type: 'TOGGLE_ALL_NUMBERS' }).numbers).toEqual([2]);
  });

  it('switches between major and minor', () => {
    const minor = intervalsReducer(INITIAL_INTERVALS_STATE, { type: 'TOGGLE_QUALITY' });
    expect(minor.quality).toBe('minor');
    expect(intervalsReducer(minor, { type: 'TOGGLE_QUALITY' }).quality).toBe('major');
  });

  it('moves the root to the same note on the next string, and stops at the high e', () => {
    const onB = { ...INITIAL_INTERVALS_STATE, rootString: 1, rootFret: 1 };
    const onE = intervalsReducer(onB, { type: 'MOVE_STRING', payload: 1 });
    expect([onE.rootString, onE.rootFret]).toEqual([0, 8]);
    expect(intervalsReducer(onE, { type: 'MOVE_STRING', payload: 1 })).toBe(onE);
  });

  it('wraps the root an octave at either end of the string', () => {
    const atNut = { ...INITIAL_INTERVALS_STATE, rootFret: 0 };
    expect(intervalsReducer(atNut, { type: 'SHIFT_ROOT', payload: -1 }).rootFret).toBe(11);
    const atTop = { ...INITIAL_INTERVALS_STATE, rootFret: 21 };
    expect(intervalsReducer(atTop, { type: 'SHIFT_ROOT', payload: 1 }).rootFret).toBe(10);
  });

  it('moves the root to the picked note nearest its fret', () => {
    const d = intervalsReducer(INITIAL_INTERVALS_STATE, { type: 'SET_ROOT_PC', payload: 2 });
    expect([d.rootString, d.rootFret]).toEqual([4, 5]);
  });
});

describe('intervals links', () => {
  it('leaves the defaults out of the link', () => {
    expect(encodeIntervals(INITIAL_INTERVALS_STATE).toString()).toBe('');
  });

  it('writes and reads back a changed setup', () => {
    const state: IntervalsState = {
      rootString: 2,
      rootFret: 5,
      numbers: [3, 5, 7],
      quality: 'minor',
      showAllNotes: true,
      fretCount: 21,
    };
    expect(encodeIntervals(state).toString()).toBe('str=3&at=5&ints=3%2C5%2C7&q=minor&notes=1');
    expect(decodeIntervals(encodeIntervals(state))).toEqual(state);
  });

  it('puts a key on the root string nearest the default fret', () => {
    const e = decode('key=E&str=6');
    expect([e.rootString, e.rootFret]).toEqual([5, 0]);
  });

  it('clamps an out-of-range string and fret, and drops the rest of the junk', () => {
    expect(decode('str=9&at=-4&ints=1,9,x&q=dorian&notes=yes')).toEqual({
      ...INITIAL_INTERVALS_STATE,
      rootString: 5,
      rootFret: 0,
    });
  });
});
