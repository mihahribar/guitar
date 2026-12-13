import { describe, expect, it } from 'vitest';
import { decodeFindNotes, encodeFindNotes } from './urlState';

describe('find notes links', () => {
  it('leaves the defaults out', () => {
    expect(encodeFindNotes({ game: 'list', time: 60 }).toString()).toBe('');
  });

  it('writes the time only with Flash open', () => {
    expect(encodeFindNotes({ game: 'flash', time: 120 }).toString()).toBe('game=flash&time=120');
    expect(encodeFindNotes({ game: 'neck', time: 120 }).toString()).toBe('game=neck');
  });

  it('falls back to the defaults for anything unknown', () => {
    expect(decodeFindNotes(new URLSearchParams('game=chess&time=45'))).toEqual({
      game: 'list',
      time: 60,
    });
    expect(decodeFindNotes(new URLSearchParams('game=flash&time=30'))).toEqual({
      game: 'flash',
      time: 30,
    });
  });
});
