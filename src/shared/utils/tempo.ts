/**
 * Tempo shared by the metronome and the rhythm page: its range and the Italian
 * name of a tempo
 */

/** Tempo range of the metronome and the rhythm page, in beats per minute */
export const MIN_BPM = 1;
export const MAX_BPM = 240;
/** Starting tempo of the metronome and the rhythm page */
export const DEFAULT_BPM = 120;

/** A whole-number tempo inside the range */
export const clampBpm = (bpm: number): number =>
  Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)));

/** Italian tempo markings, each with the fastest BPM it covers */
const TEMPO_MARKINGS: readonly { name: string; maxBpm: number }[] = [
  { name: 'Larghissimo', maxBpm: 20 },
  { name: 'Grave', maxBpm: 40 },
  { name: 'Lento', maxBpm: 45 },
  { name: 'Largo', maxBpm: 50 },
  { name: 'Adagio', maxBpm: 60 },
  { name: 'Adagietto', maxBpm: 70 },
  { name: 'Andante', maxBpm: 85 },
  { name: 'Moderato', maxBpm: 97 },
  { name: 'Allegretto', maxBpm: 109 },
  { name: 'Allegro', maxBpm: 132 },
  { name: 'Vivace', maxBpm: 140 },
  { name: 'Presto', maxBpm: 177 },
  { name: 'Prestissimo', maxBpm: 240 },
];

/** The Italian name of the band a tempo falls in */
export const tempoMarking = (bpm: number): string =>
  (
    TEMPO_MARKINGS.find((marking) => bpm <= marking.maxBpm) ??
    TEMPO_MARKINGS[TEMPO_MARKINGS.length - 1]
  ).name;
