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

import type { FretCount } from '../constants/fretboard';
import { nearest } from './fretPositions';
import { mod } from './keys';

interface AnchoredState {
  root: number;
  anchorFret: number;
  /** Frets on the player's neck; from the settings, never from a link */
  fretCount: FretCount;
}

/** How to read a pattern's id and its place on the neck */
interface Placement<Item, Id> {
  idOf: (item: Item) => Id;
  positionOf: (item: Item) => number;
}

/** Items without duplicates, in `order` */
export function sortByOrder<T>(items: readonly T[], order: readonly T[]): T[] {
  return [...new Set(items)].sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

/**
 * The patterns to draw: every one with a selected id when `wholeNeck` is on,
 * otherwise the one of each selected id nearest `anchorFret`, ordered up the
 * neck. Empty when no pattern has a selected id; each page picks its fallback.
 */
export function visibleByAnchor<Item, Id>(
  sequence: readonly Item[],
  ids: readonly Id[],
  anchorFret: number,
  wholeNeck: boolean,
  { idOf, positionOf }: Placement<Item, Id>
): Item[] {
  if (wholeNeck) return sequence.filter((item) => ids.includes(idOf(item)));
  return ids
    .map((id) =>
      nearest(
        sequence.filter((item) => idOf(item) === id),
        positionOf,
        anchorFret
      )
    )
    .filter((item): item is Item => item !== undefined)
    .sort((a, b) => positionOf(a) - positionOf(b));
}

interface AnchoredSelectionConfig<S extends AnchoredState, Id, Item> extends Placement<Item, Id> {
  /** Every id in order; the walk rotates the selection around this list */
  allIds: readonly Id[];
  getIds: (state: S) => readonly Id[];
  withIds: (state: S, ids: Id[]) => S;
  /** Every pattern the settings give, in order up the neck */
  sequence: (state: S) => readonly Item[];
}

export function anchoredSelection<S extends AnchoredState, Id, Item>(
  config: AnchoredSelectionConfig<S, Id, Item>
) {
  const { allIds, getIds, withIds, idOf, positionOf } = config;

  /** Ids without duplicates, in `allIds` order */
  const sortIds = (ids: readonly Id[]) => sortByOrder(ids, allIds);

  const lead = (state: S, anchorFret = state.anchorFret) => {
    const sequence = config.sequence(state);
    const visible = visibleByAnchor(sequence, getIds(state), anchorFret, false, config);
    const item = nearest(visible, positionOf, anchorFret);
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

  /**
   * Follow the player's neck. Patterns past a shorter neck's last fret are gone,
   * so the lead re-anchors to the nearest one left.
   */
  const setFretCount = (state: S, fretCount: FretCount): S =>
    state.fretCount === fretCount ? state : reanchor({ ...state, fretCount });

  return {
    sortIds,
    lead,
    anchorNear,
    reanchor,
    step,
    toggle,
    solo,
    toggleAll,
    setRoot,
    setFretCount,
  };
}
