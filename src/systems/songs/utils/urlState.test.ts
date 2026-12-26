import { describe, expect, it } from 'vitest';
import { SONGS } from '../constants/songs';
import { decodeSongPlace, encodeSongPlace } from './urlState';

describe('song links', () => {
  it('reads back every part of every song', () => {
    for (const song of SONGS) {
      for (const { id } of song.parts) {
        const search = `?${encodeSongPlace({ song, partId: id })}`;
        expect(decodeSongPlace(search)).toEqual({ song, partId: id });
      }
    }
  });

  it('keeps links from before there was a second song', () => {
    expect(decodeSongPlace('?part=solo-1')).toEqual({ song: SONGS[0], partId: 'solo-1' });
  });

  it('falls back to the first song and part', () => {
    expect(decodeSongPlace('?song=nope&part=nope').song).toBe(SONGS[0]);
    expect(decodeSongPlace('?song=nothing-else-matters&part=solo-1').partId).toBe('intro');
  });
});
