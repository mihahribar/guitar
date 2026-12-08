/**
 * Chord finder settings in the URL query string
 *
 * `frets=x32213&as=Am7%2FC`. `frets` lists the strings from low E to high E,
 * as chord charts write them: one character per string (`x32010`) when every
 * fret is a single digit, dashed (`x-10-12-12-11-x`) otherwise. `as` is the
 * chosen name, kept only when it isn't the primary one. Both formats are part
 * of shared links, so changing either breaks links already sent.
 */

import { withoutDefaults } from '@/shared/utils/urlParams';
import { fretSpanFits } from '@/shared/utils/chordBox';
import { FRETBOARD_CONSTANTS } from '@/shared/constants/fretboard';
import type { ChordShape, FretState } from '@/shared/types/chordBox';

const STRING_COUNT = 6;

interface ChordsSettings {
  /** One fret state per string, index 0 = high E */
  shape: ChordShape;
  /** Chosen reading's name; empty for the primary reading */
  as: string;
}

/** C major, x32010 */
export const DEFAULT_CHORDS_SETTINGS: ChordsSettings = {
  shape: [0, 1, 0, 2, 3, null],
  as: '',
};

function parseFret(token: string): FretState | undefined {
  if (token === 'x' || token === 'X') return null;
  if (!/^\d{1,2}$/.test(token)) return undefined;
  const fret = Number(token);
  return fret <= FRETBOARD_CONSTANTS.MAX_FRET ? fret : undefined;
}

/** Shape from a link; `undefined` for anything malformed or wider than the box shows */
export function parseFrets(value: string | null): ChordShape | undefined {
  if (!value) return undefined;
  const tokens = value.includes('-') ? value.split('-') : [...value];
  if (tokens.length !== STRING_COUNT) return undefined;
  const frets = tokens.map(parseFret);
  if (frets.some((fret) => fret === undefined)) return undefined;
  // The link runs low E to high E; the app indexes from high E
  const shape = (frets as FretState[]).reverse();
  return fretSpanFits(shape) ? shape : undefined;
}

/** Shape as written in a link, low E first */
export function encodeFrets(shape: ChordShape): string {
  const tokens = shape
    .slice()
    .reverse()
    .map((fret) => (fret === null ? 'x' : String(fret)));
  return tokens.every((token) => token.length === 1) ? tokens.join('') : tokens.join('-');
}

function encodeAll(settings: ChordsSettings): URLSearchParams {
  return new URLSearchParams({ frets: encodeFrets(settings.shape), as: settings.as });
}

/** Settings for a link to this page, leaving out the defaults */
export function encodeChords(settings: ChordsSettings): URLSearchParams {
  return withoutDefaults(encodeAll(settings), encodeAll(DEFAULT_CHORDS_SETTINGS));
}

/**
 * Settings from a link; a missing or malformed shape keeps the default. `as`
 * is returned as written, and the page drops it if it isn't a reading of the shape.
 */
export function decodeChords(params: URLSearchParams): ChordsSettings {
  return {
    shape: parseFrets(params.get('frets')) ?? DEFAULT_CHORDS_SETTINGS.shape,
    as: params.get('as') ?? '',
  };
}
