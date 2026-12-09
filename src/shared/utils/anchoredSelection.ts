/**
 * A multi-select of patterns held as ids plus an anchor fret, shared by 3NPS,
 * Arpeggios and the voicing pages (Triads, 7ths). Storing ids and a fret, not
 * indices into one sequence, keeps the same patterns near the same spot on the
 * neck when a setting rebuilds the sequence.
 *
 * The selected pattern nearest the anchor leads the group: the arrows walk it
 * along the sequence, a settings change re-anchors to it, and collapsing the
 * selection keeps it.
 */

import { nearest } from './fretPositions';
import { mod } from './keys';

interface AnchoredState {
  root: number;
  anchorFret: number;
}

export interface AnchoredSelectionConfig<S extends AnchoredState, Id, Item> {
  /** Every id in order; the walk rotates the selection around this list */
  allIds: readonly Id[];
  getIds: (state: S) => readonly Id[];
  withIds: (state: S, ids: Id[]) => S;
  /** Every pattern the settings give, in order up the neck */
  sequence: (state: S) => readonly Item[];
  /** One pattern per selected id, the one nearest `anchorFret` */
  visible: (sequence: readonly Item[], state: S, anchorFret: number) => readonly Item[];
  idOf: (item: Item) => Id;
  positionOf: (item: Item) => number;
}

export function anchoredSelection<S extends AnchoredState, Id, Item>(
  config: AnchoredSelectionConfig<S, Id, Item>
) {
  const { allIds, getIds, withIds, idOf, positionOf } = config;

  /** Ids without duplicates, in `allIds` order */
  const sortIds = (ids: readonly Id[]) =>
    [...new Set(ids)].sort((a, b) => allIds.indexOf(a) - allIds.indexOf(b));

  const lead = (state: S, anchorFret = state.anchorFret) => {
    const sequence = config.sequence(state);
    const item = nearest(config.visible(sequence, state, anchorFret), positionOf, anchorFret);
    return { sequence, lead: item };
  };

  /** Anchored at the lead pattern nearest `fret` */
  const anchorNear = (state: S, fret: number): S => {
    const item = lead(state, fret).lead;
    return { ...state, anchorFret: item ? positionOf(item) : 0 };
  };

  /** Re-anchor to the lead pattern's new home after a setting changed */
  const reanchor = (state: S): S => {
    const item = lead(state).lead;
    return item ? { ...state, anchorFret: positionOf(item) } : state;
  };

  /**
   * Walk the whole selection one pattern up or down the neck: the lead moves
   * to its neighbour in the sequence and every other selected id shifts by the
   * same number of places, so the group keeps its spacing.
   */
  const step = (state: S, delta: 1 | -1): S => {
    const { sequence, lead: from } = lead(state);
    if (!from) return state;
    const target = sequence[mod(sequence.indexOf(from) + delta, sequence.length)];
    const shift = allIds.indexOf(idOf(target)) - allIds.indexOf(idOf(from));
    const ids = getIds(state).map((id) => allIds[mod(allIds.indexOf(id) + shift, allIds.length)]);
    return { ...withIds(state, sortIds(ids)), anchorFret: positionOf(target) };
  };

  /** Add or remove one id, always leaving at least one selected */
  const toggle = (state: S, id: Id): S => {
    const ids = getIds(state);
    const next = ids.includes(id) ? ids.filter((other) => other !== id) : sortIds([...ids, id]);
    return next.length > 0 ? withIds(state, next) : state;
  };

  /** Only `id`, at its pattern nearest the anchor */
  const solo = (state: S, id: Id): S => reanchor(withIds(state, [id]));

  /** Select every id, or collapse back to the lead's */
  const toggleAll = (state: S): S => {
    if (getIds(state).length < allIds.length) return withIds(state, [...allIds]);
    const item = lead(state).lead;
    return item ? withIds(state, [idOf(item)]) : state;
  };

  /** Keep the selection, re-anchoring to its lowest spot in the new key */
  const setRoot = (state: S, root: number): S => anchorNear({ ...state, root }, 0);

  return { sortIds, lead, anchorNear, reanchor, step, toggle, solo, toggleAll, setRoot };
}
