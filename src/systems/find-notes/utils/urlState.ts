import { parseEnum, withoutDefaults } from '@/shared/utils/urlParams';
import {
  DEFAULT_FLASH_TIME,
  FLASH_TIMES,
  GAME_TYPES,
  type FlashTime,
  type GameType,
} from './findNotes';

export interface FindNotesSettings {
  game: GameType;
  /** Flash's round length in seconds */
  time: FlashTime;
}

const DEFAULTS: FindNotesSettings = { game: 'list', time: DEFAULT_FLASH_TIME };

/** Settings for a link: the game, and `time` only with Flash open; defaults left out */
export function encodeFindNotes({ game, time }: FindNotesSettings): URLSearchParams {
  const params = new URLSearchParams({ game, time: String(time) });
  if (game !== 'flash') params.delete('time');
  return withoutDefaults(
    params,
    new URLSearchParams({ game: DEFAULTS.game, time: String(DEFAULTS.time) })
  );
}

/** Settings from a link; anything missing or unrecognised keeps its default */
export function decodeFindNotes(params: URLSearchParams): FindNotesSettings {
  return {
    game: parseEnum(params.get('game'), GAME_TYPES) ?? DEFAULTS.game,
    time: parseEnum(params.get('time'), FLASH_TIMES) ?? DEFAULTS.time,
  };
}
