import { describe, it, expect } from 'vitest';
import { anchoredSelection } from './anchoredSelection';

type Id = 'a' | 'b' | 'c';
interface Item {
  id: Id;
  fret: number;
}
interface State {
  root: number;
  anchorFret: number;
  ids: Id[];
}

// a b c a b c up the neck, three frets apart
const SEQUENCE: Item[] = [0, 3, 6, 9, 12, 15].map((fret, i) => ({
  id: (['a', 'b', 'c'] as const)[i % 3],
  fret,
}));

const selection = anchoredSelection<State, Id, Item>({
  allIds: ['a', 'b', 'c'],
  getIds: (state) => state.ids,
  withIds: (state, ids) => ({ ...state, ids }),
  sequence: () => SEQUENCE,
  // the nearest item of each selected id
  visible: (sequence, state, anchorFret) =>
    state.ids.map(
      (id) =>
        sequence
          .filter((item) => item.id === id)
          .sort((x, y) => Math.abs(x.fret - anchorFret) - Math.abs(y.fret - anchorFret))[0]
    ),
  idOf: (item) => item.id,
  positionOf: (item) => item.fret,
});

const at = (anchorFret: number, ids: Id[]): State => ({ root: 0, anchorFret, ids });

describe('anchoredSelection', () => {
  it('walks the lead to its neighbour and shifts the rest by the same step', () => {
    expect(selection.step(at(3, ['a', 'b']), 1)).toEqual(at(6, ['b', 'c']));
    expect(selection.step(at(3, ['b']), -1)).toEqual(at(0, ['a']));
  });

  it('wraps at either end of the sequence and of the ids', () => {
    expect(selection.step(at(15, ['c']), 1)).toEqual(at(0, ['a']));
    expect(selection.step(at(0, ['a', 'c']), -1)).toEqual(at(15, ['b', 'c']));
  });

  it('never leaves the selection empty', () => {
    expect(selection.toggle(at(0, ['a']), 'a')).toEqual(at(0, ['a']));
    expect(selection.toggle(at(0, ['c']), 'a')).toEqual(at(0, ['a', 'c']));
  });

  it('collapses a full selection to the lead', () => {
    expect(selection.toggleAll(at(4, ['a']))).toEqual(at(4, ['a', 'b', 'c']));
    expect(selection.toggleAll(at(4, ['a', 'b', 'c']))).toEqual(at(4, ['b']));
  });

  it('re-anchors a solo selection at its nearest pattern', () => {
    expect(selection.solo(at(7, ['a', 'b']), 'c')).toEqual(at(6, ['c']));
  });
});
