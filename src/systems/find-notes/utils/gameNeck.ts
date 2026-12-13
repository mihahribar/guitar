/**
 * What the game necks draw: the player's marks, graded or not, and Flash's finds.
 */

import { buildNeckDots, type NeckDot, type PatternNote } from '@/shared/utils/neckDots';
import { noteAt, noteName, type Grade } from './findNotes';

const MARK_COLOR = '#3B82F6';
export const RIGHT_COLOR = '#22C55E';
export const WRONG_COLOR = '#EF4444';
export const MISSED_COLOR = '#F59E0B';

/** A dot named after the note under it */
function named(key: string, color: string, description?: string): PatternNote {
  return { colors: [color], label: noteName(noteAt(key)), description };
}

/**
 * The player's marks: plain blue dots with no name while the round is open, so
 * the neck gives nothing away. Once graded, right marks turn green, wrong ones
 * red, and the places no mark found show in amber, each named.
 */
export function marksNeck(marks: ReadonlySet<string>, result: Grade | null): Map<string, NeckDot> {
  const pattern = new Map<string, PatternNote>();
  if (!result) {
    for (const key of marks) pattern.set(key, { colors: [MARK_COLOR], description: 'marked' });
  } else {
    for (const key of result.missed) pattern.set(key, named(key, MISSED_COLOR, 'missed'));
    for (const key of result.right) pattern.set(key, named(key, RIGHT_COLOR, 'right'));
    for (const key of result.wrong) pattern.set(key, named(key, WRONG_COLOR, 'wrong'));
  }
  return buildNeckDots({ pattern });
}

/** Flash: found notes in green, the last wrong tap in red */
export function flashNeck(found: readonly (string | null)[], miss: string | null) {
  const pattern = new Map<string, PatternNote>();
  for (const key of found) if (key) pattern.set(key, named(key, RIGHT_COLOR));
  if (miss) pattern.set(miss, named(miss, WRONG_COLOR, 'wrong'));
  return buildNeckDots({ pattern });
}
