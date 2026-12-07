import { describe, expect, it } from 'vitest';
import { SUBDIVISIONS } from '../constants';
import { DEFAULT_METRONOME_SETTINGS, decodeMetronome, encodeMetronome } from './urlState';

describe('metronome links', () => {
  it('leaves the defaults out', () => {
    expect(encodeMetronome(DEFAULT_METRONOME_SETTINGS).toString()).toBe('');
  });

  it('round-trips every setting', () => {
    const settings = {
      bpm: 72,
      beatsPerBar: 7,
      accentFirst: false,
      subdivision: SUBDIVISIONS[2],
      timerEnabled: true,
      timerSeconds: 90,
    };
    expect(encodeMetronome(settings).toString()).toBe(
      'bpm=72&beats=7&accent=0&sub=triplets&timer=90'
    );
    expect(decodeMetronome(encodeMetronome(settings))).toEqual(settings);
  });

  it('leaves the timer out while it is off', () => {
    const settings = { ...DEFAULT_METRONOME_SETTINGS, timerSeconds: 90 };
    expect(encodeMetronome(settings).toString()).toBe('');
  });

  it('falls back or clamps on junk', () => {
    const decoded = decodeMetronome(
      new URLSearchParams('bpm=999&beats=0&accent=yes&sub=polka&timer=abc')
    );
    expect(decoded).toEqual({ ...DEFAULT_METRONOME_SETTINGS, bpm: 240, beatsPerBar: 1 });
  });
});
