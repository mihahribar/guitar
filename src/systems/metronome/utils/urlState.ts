/**
 * Metronome settings in the URL query string
 *
 * `bpm=90&beats=3&accent=0&sub=triplets&timer=300`; settings that match the
 * defaults are left out. `timer` is the countdown in seconds and is only in
 * the link while the timer is on. Subdivision ids are part of the link format.
 */

import { parseEnum, parseFlag, parseInteger, withoutDefaults } from '@/shared/utils/urlParams';
import { MAX_BPM, MIN_BPM } from '@/shared/utils/tempo';
import type { RhythmPattern } from '@/shared/types/rhythm';
import { DEFAULT_SUBDIVISION, METRONOME_CONSTANTS, SUBDIVISIONS } from '../constants';

export interface MetronomeSettings {
  bpm: number;
  beatsPerBar: number;
  accentFirst: boolean;
  subdivision: RhythmPattern;
  timerEnabled: boolean;
  timerSeconds: number;
}

export const DEFAULT_METRONOME_SETTINGS: MetronomeSettings = {
  bpm: METRONOME_CONSTANTS.DEFAULT_BPM,
  beatsPerBar: METRONOME_CONSTANTS.DEFAULT_BEATS,
  accentFirst: true,
  subdivision: DEFAULT_SUBDIVISION,
  timerEnabled: false,
  timerSeconds: METRONOME_CONSTANTS.DEFAULT_TIMER_SECONDS,
};

const SUBDIVISION_IDS = SUBDIVISIONS.map((subdivision) => subdivision.id);

function encodeAll(settings: MetronomeSettings): URLSearchParams {
  return new URLSearchParams({
    bpm: String(settings.bpm),
    beats: String(settings.beatsPerBar),
    accent: settings.accentFirst ? '1' : '0',
    sub: settings.subdivision.id,
    timer: settings.timerEnabled ? String(settings.timerSeconds) : '',
  });
}

/** Settings for a link to this page, leaving out the defaults */
export function encodeMetronome(settings: MetronomeSettings): URLSearchParams {
  return withoutDefaults(encodeAll(settings), encodeAll(DEFAULT_METRONOME_SETTINGS));
}

/** Settings from a link; anything missing or unrecognised keeps its default */
export function decodeMetronome(params: URLSearchParams): MetronomeSettings {
  const defaults = DEFAULT_METRONOME_SETTINGS;
  const { MIN_BEATS, MAX_BEATS, MAX_TIMER_SECONDS } = METRONOME_CONSTANTS;
  const subId = parseEnum(params.get('sub'), SUBDIVISION_IDS);
  const timer = parseInteger(params.get('timer'), 1, MAX_TIMER_SECONDS);
  return {
    bpm: parseInteger(params.get('bpm'), MIN_BPM, MAX_BPM) ?? defaults.bpm,
    beatsPerBar: parseInteger(params.get('beats'), MIN_BEATS, MAX_BEATS) ?? defaults.beatsPerBar,
    accentFirst: parseFlag(params.get('accent')) ?? defaults.accentFirst,
    subdivision:
      SUBDIVISIONS.find((subdivision) => subdivision.id === subId) ?? defaults.subdivision,
    timerEnabled: timer !== undefined,
    timerSeconds: timer ?? defaults.timerSeconds,
  };
}
