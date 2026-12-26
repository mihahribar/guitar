import { parseEnum } from '@/shared/utils/urlParams';
import { SONGS } from '../constants/songs';
import type { Song } from '../types';

/** A song and the part of it that is open */
interface SongPlace {
  song: Song;
  partId: string;
}

/** The place in the link; an unknown song or part falls back to the first one */
export function decodeSongPlace(search: string): SongPlace {
  const params = new URLSearchParams(search);
  const ids = SONGS.map(({ id }) => id);
  const songId = parseEnum(params.get('song'), ids);
  const song = SONGS.find(({ id }) => id === songId) ?? SONGS[0];
  const partIds = song.parts.map(({ id }) => id);
  return { song, partId: parseEnum(params.get('part'), partIds) ?? partIds[0] };
}

export function encodeSongPlace({ song, partId }: SongPlace): URLSearchParams {
  const params = new URLSearchParams();
  if (song !== SONGS[0]) params.set('song', song.id);
  if (partId !== song.parts[0].id) params.set('part', partId);
  return params;
}
