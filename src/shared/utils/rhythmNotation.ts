import type { RhythmNote } from '../types/rhythm';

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
