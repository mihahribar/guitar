/**
 * Selection reducer shared by the voicing visualizers (Triads, 7ths)
 *
 * Any number of inversions and string sets can be shown at once. The selection
 * is stored as inversions plus an anchor fret, so changing string sets or
 * quality keeps the same voicings near the same spot on the neck.
 */

import type {
  Voicing,
  VoicingSelection,
  VoicingSelectionAction,
  VoicingSelectionConfig,
} from '../types/voicing';
import { anchoredSelection } from './anchoredSelection';
import { visibleVoicings } from './voicings';

/** Selected string sets as a duplicate-free list, in the config's order (lowest set first) */
export function sortStringSets<S>(stringSets: readonly S[], order: readonly S[]): S[] {
  return [...new Set(stringSets)].sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

/** The anchored selection over one system's voicings */
function selectionOf<Q extends string, I extends number, S>(
  config: VoicingSelectionConfig<Q, I, S>
) {
  // The lead walks the lowest selected string set; other sets follow the anchor
  return anchoredSelection<VoicingSelection<Q, I, S>, I, Voicing<I>>({
    allIds: config.inversions,
    getIds: (state) => state.inversions,
    withIds: (state, inversions) => ({ ...state, inversions }),
    sequence: (state) => config.buildSequence(state.root, state.quality, state.stringSets[0]),
    visible: (sequence, state, anchorFret) =>
      visibleVoicings(sequence, state.inversions, anchorFret, false),
    idOf: (voicing) => voicing.inversion,
    positionOf: (voicing) => voicing.position,
  });
}

/**
 * A selection anchored at its lead voicing nearest `nearFret`: by default its
 * lowest spot on the neck
 */
export function createVoicingSelection<Q extends string, I extends number, S>(
  config: VoicingSelectionConfig<Q, I, S>,
  base: NoInfer<Omit<VoicingSelection<Q, I, S>, 'anchorFret'>>,
  nearFret = 0
): VoicingSelection<Q, I, S> {
  return selectionOf(config).anchorNear({ ...base, anchorFret: nearFret }, nearFret);
}

/** Move every selected string set `delta` sets along, unless one would fall off the end */
function shiftSets<Q extends string, I extends number, S>(
  config: VoicingSelectionConfig<Q, I, S>,
  state: VoicingSelection<Q, I, S>,
  delta: 1 | -1
): VoicingSelection<Q, I, S> {
  const shifted = state.stringSets.map((set) => config.stringSets.indexOf(set) + delta);
  const fits = shifted.every((index) => index >= 0 && index < config.stringSets.length);
  return fits
    ? selectionOf(config).reanchor({
        ...state,
        stringSets: shifted.map((index) => config.stringSets[index]),
      })
    : state;
}

export function voicingSelectionReducer<Q extends string, I extends number, S>(
  config: VoicingSelectionConfig<Q, I, S>,
  state: VoicingSelection<Q, I, S>,
  action: VoicingSelectionAction<Q, I, S>
): VoicingSelection<Q, I, S> {
  const selection = selectionOf(config);
  switch (action.type) {
    case 'SET_ROOT':
      return selection.setRoot(state, action.payload);
    case 'SET_QUALITY':
      // Same inversions near the same fret; only some chord tones move
      return { ...state, quality: action.payload };
    case 'NEXT':
      return selection.step(state, 1);
    case 'PREVIOUS':
      return selection.step(state, -1);
    case 'TOGGLE_INVERSION':
      return selection.toggle(state, action.payload);
    case 'SOLO_INVERSION':
      return { ...state, inversions: [action.payload] };
    case 'TOGGLE_ALL_INVERSIONS':
      return selection.toggleAll(state);
    case 'TOGGLE_STRING_SET': {
      const stringSets = state.stringSets.includes(action.payload)
        ? state.stringSets.filter((set) => set !== action.payload)
        : sortStringSets([...state.stringSets, action.payload], config.stringSets);
      // Always leave at least one string set on the fretboard
      return stringSets.length > 0 ? selection.reanchor({ ...state, stringSets }) : state;
    }
    case 'SOLO_STRING_SET':
      return selection.reanchor({ ...state, stringSets: [action.payload] });
    case 'SETS_UP':
      return shiftSets(config, state, 1);
    case 'SETS_DOWN':
      return shiftSets(config, state, -1);
    case 'TOGGLE_WHOLE_NECK':
      return { ...state, wholeNeck: !state.wholeNeck };
    case 'TOGGLE_SHOW_ALL_NOTES':
      return { ...state, showAllNotes: !state.showAllNotes };
    default:
      return state;
  }
}
