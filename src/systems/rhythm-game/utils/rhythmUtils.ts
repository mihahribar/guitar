/**
 * Rhythm utility functions
 *
 * Helper functions for rhythm pattern validation, randomization,
 * and subdivision calculations.
 */

import type {
  RhythmPattern,
  RhythmNote,
  PanelIndex,
  BeatIndex,
  RandomPoolAction,
  SubdivisionType,
} from '../types';
import {
  ALL_PATTERNS,
  DEFAULT_PATTERN,
  PATTERNS_BY_CATEGORY,
  RHYTHM_GAME_CONSTANTS,
} from '../constants';

/**
 * Get a random pattern from a pool
 * @param pool - Patterns to pick from
 * @returns A random rhythm pattern
 */
export const getRandomPattern = (pool: RhythmPattern[] = ALL_PATTERNS): RhythmPattern => {
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
};

/**
 * Get a random pattern that differs from the current one, so a swap is always visible
 * @param current - The pattern being replaced
 * @param pool - Patterns to pick from
 * @returns A different rhythm pattern, or undefined when the pool has none
 */
export const getRandomPatternExcept = (
  current: RhythmPattern,
  pool: RhythmPattern[] = ALL_PATTERNS
): RhythmPattern | undefined => {
  const others = pool.filter((pattern) => pattern.id !== current.id);
  return others[Math.floor(Math.random() * others.length)];
};

/**
 * Ids of the patterns Randomize and Random Change pick from. It may be empty,
 * which leaves the panels as they are until something is picked again
 */
export const randomPoolReducer = (pool: string[], action: RandomPoolAction): string[] => {
  switch (action.type) {
    case 'TOGGLE_PATTERN':
      return pool.includes(action.payload)
        ? pool.filter((id) => id !== action.payload)
        : [...pool, action.payload];
    case 'SOLO_PATTERN':
      return [action.payload];
    case 'TOGGLE_CATEGORY': {
      const ids = PATTERNS_BY_CATEGORY[action.payload].map((pattern) => pattern.id);
      // A partly selected group fills up first, and clears once it is full
      return ids.every((id) => pool.includes(id))
        ? pool.filter((id) => !ids.includes(id))
        : [...pool, ...ids.filter((id) => !pool.includes(id))];
    }
    case 'SELECT_ALL':
      return ALL_PATTERNS.map((pattern) => pattern.id);
    case 'SELECT_NONE':
      return [];
  }
};

/**
 * Beat on which random change swaps a panel, so the player sees the new pattern
 * RANDOM_CHANGE_LEAD_BEATS beats before playing it. A two-beat bar gets one beat
 * of warning, as two would land on the beat the panel plays
 * @param panel - The panel being swapped
 * @param beatCount - Beats in the bar
 * @returns The beat to swap it on
 */
export const getRandomChangeBeat = (panel: PanelIndex, beatCount: number): BeatIndex => {
  const lead = Math.min(RHYTHM_GAME_CONSTANTS.RANDOM_CHANGE_LEAD_BEATS, beatCount - 1);
  return (panel - lead + beatCount) % beatCount;
};

/**
 * One beat of random change. The panel for the next bar is picked on panel 1's swap
 * beat, which opens the swap window for that bar, so every bar played differs from
 * the one before in exactly one panel
 * @param beat - The beat just reached
 * @param pending - Panel picked but not yet swapped, if any
 * @param beatCount - Beats in the bar
 * @param pickPanel - Picks the panel to swap
 * @returns The panel still waiting, and the panel to swap on this beat
 */
export const stepRandomChange = (
  beat: BeatIndex,
  pending: PanelIndex | null,
  beatCount: number,
  pickPanel: () => PanelIndex = () => Math.floor(Math.random() * beatCount)
): { pending: PanelIndex | null; swap: PanelIndex | null } => {
  const target = beat === getRandomChangeBeat(0, beatCount) ? pickPanel() : pending;
  return target !== null && getRandomChangeBeat(target, beatCount) === beat
    ? { pending: null, swap: target }
    : { pending: target, swap: null };
};

/**
 * Clicks for one beat, each at a fraction of the beat: the metronome click on
 * the beat when `playBeat` is on, and one click per played note of the
 * pattern when `playNotes` is on. Rests stay silent.
 */
export const rhythmClicksForBeat = (
  pattern: RhythmPattern,
  playNotes: boolean,
  playBeat: boolean
): { offset: number; kind: 'beat' | 'note' }[] => {
  const clicks: { offset: number; kind: 'beat' | 'note' }[] = [];
  if (playBeat) clicks.push({ offset: 0, kind: 'beat' });
  if (!playNotes) return clicks;
  let offset = 0;
  for (const note of pattern.notes) {
    if (!note.isRest) clicks.push({ offset, kind: 'note' });
    offset += note.duration;
  }
  return clicks;
};

/**
 * Which slots of a beat a pattern plays on, e.g. `[true, false, true, true]`
 * for eighth + two sixteenths split into four sixteenth slots
 */
export const getPlayedSlots = (notes: RhythmNote[], slotCount: number): boolean[] => {
  const slots = Array<boolean>(slotCount).fill(false);
  let start = 0;
  for (const note of notes) {
    if (!note.isRest) slots[Math.round(start * slotCount)] = true;
    start += note.duration;
  }
  return slots;
};

/**
 * A pattern's name as counted on a given beat: sixteenth names count from the
 * beat number, so "1 · & a" reads "3 · & a" on beat 3
 */
export const getPatternNameOnBeat = (pattern: RhythmPattern, beatNumber: number): string =>
  pattern.category === 'sixteenths'
    ? pattern.name.replace(/^1(?= )/, String(beatNumber))
    : pattern.name;

/** How each subdivision counts a beat, the beat number standing in for "1" */
const COUNT_SYLLABLES: Record<SubdivisionType, string[]> = {
  quarter: ['1'],
  eighths: ['1', '&'],
  sixteenths: ['1', 'e', '&', 'a'],
  triplets: ['1', 'trip', 'let'],
};

/**
 * The count of one beat, each syllable marked played or rested: eighth + two
 * sixteenths on beat 3 counts "3 e & a" with the "e" rested
 */
export const getBeatCount = (
  pattern: RhythmPattern,
  beatNumber: number
): { syllable: string; played: boolean }[] => {
  const syllables = COUNT_SYLLABLES[pattern.category];
  const played = getPlayedSlots(pattern.notes, syllables.length);
  return syllables.map((syllable, index) => ({
    syllable: index === 0 ? String(beatNumber) : syllable,
    played: played[index],
  }));
};

/**
 * The beat after `previous` in a run that opens with a bar of count-in. Count-in
 * beats are numbered -beatCount to -1, so 0 is always the first panel
 * @param previous - The beat booked last, or null at Start
 * @param beatCount - Beats in the bar; it may have shrunk since `previous`
 */
export const getNextBeat = (previous: number | null, beatCount: number): number => {
  if (previous === null) return -beatCount;
  if (previous < 0) return previous + 1;
  return previous + 1 < beatCount ? previous + 1 : 0;
};

/**
 * The bar with beats added at the end, or taken from the end, kept between
 * MIN_BEATS and MAX_BEATS. New beats are quarter notes
 */
export const resizePanels = (panels: RhythmPattern[], delta: number): RhythmPattern[] => {
  const { MIN_BEATS, MAX_BEATS } = RHYTHM_GAME_CONSTANTS;
  const count = Math.min(MAX_BEATS, Math.max(MIN_BEATS, panels.length + delta));
  return Array.from({ length: count }, (_, index) => panels[index] ?? DEFAULT_PATTERN);
};
