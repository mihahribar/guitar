/**
 * Pure metronome logic: which clicks a beat plays, tap tempo, tempo names and
 * the timer readout. Kept out of the hooks so it can be tested directly.
 */

import type { RhythmPattern } from '@/shared/types/rhythm';
import { CLICK_SOUNDS, METRONOME_CONSTANTS, TEMPO_MARKINGS } from '../constants';

export type ClickKind = keyof typeof CLICK_SOUNDS;

interface Click {
  /** Start of the click as a fraction of the beat, 0 is on the beat */
  offset: number;
  kind: ClickKind;
}

export const clampBpm = (bpm: number): number =>
  Math.min(METRONOME_CONSTANTS.MAX_BPM, Math.max(METRONOME_CONSTANTS.MIN_BPM, Math.round(bpm)));

/**
 * Clicks for one beat. The beat itself always clicks, even when the
 * subdivision rests on it, so the pulse is never lost; the subdivision's
 * other notes click more quietly in between.
 */
export function clicksForBeat(
  beatIndex: number,
  accentFirst: boolean,
  subdivision: RhythmPattern
): Click[] {
  const clicks: Click[] = [{ offset: 0, kind: accentFirst && beatIndex === 0 ? 'accent' : 'beat' }];
  let offset = 0;
  for (const note of subdivision.notes) {
    if (offset > 0 && !note.isRest) clicks.push({ offset, kind: 'subdivision' });
    offset += note.duration;
  }
  return clicks;
}

/** Tap times kept for tap tempo, after a tap at `now` (milliseconds) */
export function recordTap(taps: readonly number[], now: number): number[] {
  const last = taps[taps.length - 1];
  const kept = last !== undefined && now - last <= METRONOME_CONSTANTS.TAP_RESET_MS ? taps : [];
  return [...kept, now].slice(-METRONOME_CONSTANTS.TAP_HISTORY);
}

/** Tempo from the average gap between taps, or undefined until there are two taps */
export function tapTempo(taps: readonly number[]): number | undefined {
  if (taps.length < 2) return undefined;
  const averageGap = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
  return clampBpm(60000 / averageGap);
}

export const tempoMarking = (bpm: number): string =>
  (
    TEMPO_MARKINGS.find((marking) => bpm <= marking.maxBpm) ??
    TEMPO_MARKINGS[TEMPO_MARKINGS.length - 1]
  ).name;

/** `m:ss`, rounding partial seconds up so the readout reaches 0:00 only at the end */
export function formatTimer(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
