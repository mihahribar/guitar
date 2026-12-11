/**
 * Rhythm game settings in the URL query string
 *
 * `bpm=80&panels=quarter,two-eighths,triplet,quarter&pool=quarter,triplet&random=1`;
 * settings that match the defaults are left out. `panels` holds one id per beat,
 * so its length is the length of the bar. Pattern ids are part of the
 * link format, so renaming one breaks links already shared.
 */

import { parseFlag, parseInteger, parseList, withoutDefaults } from '@/shared/utils/urlParams';
import { DEFAULT_BPM, MAX_BPM, MIN_BPM } from '@/shared/utils/tempo';
import { ALL_PATTERNS, DEFAULT_PANELS, DEFAULT_PATTERN, RHYTHM_GAME_CONSTANTS } from '../constants';
import type { RhythmPattern } from '../types';

/** What a link to the rhythm page holds; playback itself always starts stopped */
interface RhythmSettings {
  bpm: number;
  panels: RhythmPattern[];
  randomChangeMode: boolean;
  playAudio: boolean;
  playMetronome: boolean;
  /** Ids of the patterns Randomize and Random Change pick from */
  randomPool: string[];
}

export const DEFAULT_RHYTHM_SETTINGS: RhythmSettings = {
  bpm: DEFAULT_BPM,
  panels: DEFAULT_PANELS,
  randomChangeMode: false,
  playAudio: false,
  playMetronome: true,
  randomPool: ALL_PATTERNS.map((pattern) => pattern.id),
};

/** Ids that links may still carry for patterns that were merged into another */
const RENAMED_PATTERN_IDS: Record<string, string> = {
  // Drawn as four sixteenth slots, it looked the same as two sixteenths + eighth
  'three-sixteenths-rest': 'two-sixteenths-eighth',
};

const findPattern = (id: string) => {
  const current = RENAMED_PATTERN_IDS[id] ?? id;
  return ALL_PATTERNS.find((pattern) => pattern.id === current);
};

/** The pool as a link writes it: `all`, `none`, or its ids in pattern order */
function encodePool(pool: readonly string[]): string {
  const ids = ALL_PATTERNS.map((pattern) => pattern.id).filter((id) => pool.includes(id));
  if (ids.length === ALL_PATTERNS.length) return 'all';
  return ids.length === 0 ? 'none' : ids.join(',');
}

function encodeAll(settings: RhythmSettings): URLSearchParams {
  return new URLSearchParams({
    bpm: String(settings.bpm),
    panels: settings.panels.map((pattern) => pattern.id).join(','),
    pool: encodePool(settings.randomPool),
    random: settings.randomChangeMode ? '1' : '0',
    audio: settings.playAudio ? '1' : '0',
    metronome: settings.playMetronome ? '1' : '0',
  });
}

/** Settings for a link to this page, leaving out the defaults */
export function encodeRhythm(settings: RhythmSettings): URLSearchParams {
  return withoutDefaults(encodeAll(settings), encodeAll(DEFAULT_RHYTHM_SETTINGS));
}

/** Settings from a link; anything missing or unrecognised keeps its default */
export function decodeRhythm(params: URLSearchParams): RhythmSettings {
  const defaults = DEFAULT_RHYTHM_SETTINGS;
  // One id per beat; a list too short or too long for a bar keeps the default length
  const { MIN_BEATS, MAX_BEATS } = RHYTHM_GAME_CONSTANTS;
  const panelIds = params.get('panels')?.split(',') ?? [];
  const beatCount =
    panelIds.length >= MIN_BEATS && panelIds.length <= MAX_BEATS
      ? panelIds.length
      : defaults.panels.length;
  // Panels keep their place, so an unknown id only resets its own panel
  const panels = Array.from(
    { length: beatCount },
    (_, index) => findPattern(panelIds[index]?.trim() ?? '') ?? DEFAULT_PATTERN
  );
  const pool = params.get('pool');
  const randomPool =
    pool === 'none'
      ? []
      : (parseList(pool, (item) => findPattern(item)?.id) ?? defaults.randomPool);
  return {
    bpm: parseInteger(params.get('bpm'), MIN_BPM, MAX_BPM) ?? defaults.bpm,
    panels,
    randomChangeMode: parseFlag(params.get('random')) ?? defaults.randomChangeMode,
    playAudio: parseFlag(params.get('audio')) ?? defaults.playAudio,
    playMetronome: parseFlag(params.get('metronome')) ?? defaults.playMetronome,
    randomPool,
  };
}
