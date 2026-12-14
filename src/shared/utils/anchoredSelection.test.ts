import type { FretCount } from '../constants/fretboard';
import { describe, it, expect } from 'vitest';
import { anchoredSelection, sortByOrder, visibleByAnchor } from './anchoredSelection';

type Id = 'a' | 'b' | 'c';
interface Item {
  id: Id;
  fret: number;
}
interface State {
  root: number;
  anchorFret: number;
  ids: Id[];
  fretCount: FretCount;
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
  idOf: (item) => item.id,
  positionOf: (item) => item.fret,
});

const at = (anchorFret: number, ids: Id[]): State => ({ root: 0, anchorFret, ids, fretCount: 21 });

const PLACEMENT = { idOf: (item: Item) => item.id, positionOf: (item: Item) => item.fret };

describe('sortByOrder', () => {
  it('drops duplicates and follows the given order', () => {
    expect(sortByOrder(['c', 'a', 'c'], ['a', 'b', 'c'])).toEqual(['a', 'c']);
    expect(sortByOrder(['D', 'C', 'E', 'C'], ['C', 'A', 'G', 'E', 'D'])).toEqual(['C', 'E', 'D']);
  });
});

describe('visibleByAnchor', () => {
  it('picks the item of each id nearest the anchor, ordered up the neck', () => {
    expect(visibleByAnchor(SEQUENCE, ['c', 'a'], 8, false, PLACEMENT)).toEqual([
      { id: 'c', fret: 6 },
      { id: 'a', fret: 9 },
    ]);
  });

  it('keeps the lower of two items equally near', () => {
    // b sits at frets 3 and 12, both 4.5 from fret 7.5
    expect(visibleByAnchor(SEQUENCE, ['b'], 7.5, false, PLACEMENT)).toEqual([{ id: 'b', fret: 3 }]);
  });

  it('shows every item of the selected ids on the whole neck', () => {
    expect(visibleByAnchor(SEQUENCE, ['b'], 0, true, PLACEMENT)).toEqual([
      { id: 'b', fret: 3 },
      { id: 'b', fret: 12 },
    ]);
  });

  it('is empty when no item has a selected id', () => {
    expect(visibleByAnchor(SEQUENCE.slice(0, 1), ['b'], 0, false, PLACEMENT)).toEqual([]);
  });
});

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
