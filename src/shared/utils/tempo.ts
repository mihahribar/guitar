/** Tempo range of the metronome and the rhythm page, in beats per minute */
export const MIN_BPM = 1;
export const MAX_BPM = 240;
/** Starting tempo of the metronome and the rhythm page */
export const DEFAULT_BPM = 120;

/** A whole-number tempo inside the range */
export const clampBpm = (bpm: number): number =>
  Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)));
