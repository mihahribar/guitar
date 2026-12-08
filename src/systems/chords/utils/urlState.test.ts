import { describe, it, expect } from 'vitest';
import {
  DEFAULT_CHORDS_SETTINGS,
  decodeChords,
  encodeChords,
  encodeFrets,
  parseFrets,
} from './urlState';

describe('chords urlState', () => {
  describe('parseFrets', () => {
    it('reads the compact form low E first', () => {
      // Index 0 = high E
      expect(parseFrets('x32010')).toEqual([0, 1, 0, 2, 3, null]);
    });

    it('reads the dashed form for frets of 10 and above', () => {
      expect(parseFrets('x-10-12-12-11-x')).toEqual([null, 11, 12, 12, 10, null]);
    });

    it('accepts a shape wider than the box shows', () => {
      expect(parseFrets('x-1-x-x-x-9')).toEqual([9, null, null, null, 1, null]);
    });

    it('accepts an upper-case X', () => {
      expect(parseFrets('X32010')).toEqual([0, 1, 0, 2, 3, null]);
    });

    it.each([
      ['five strings', 'x3201'],
      ['seven strings', 'x320100'],
      ['five dashed strings', 'x-3-2-0-1'],
      ['letters', 'abc'],
      ['a negative fret', 'x-3-2-0-1--1'],
      ['a fret past the neck', 'x-22-x-x-x-x'],
      ['an empty value', ''],
    ])('rejects %s', (_, value) => {
      expect(parseFrets(value)).toBeUndefined();
    });
  });

  describe('encodeFrets', () => {
    it('writes single-digit shapes compactly', () => {
      expect(encodeFrets([0, 1, 0, 2, 3, null])).toBe('x32010');
    });

    it('writes dashes when any fret has two digits', () => {
      expect(encodeFrets([null, 11, 12, 12, 10, null])).toBe('x-10-12-12-11-x');
    });

    it('round-trips both forms', () => {
      for (const value of ['x32010', '022100', 'x-10-12-12-11-x', 'xxxxxx']) {
        expect(encodeFrets(parseFrets(value)!)).toBe(value);
      }
    });
  });

  describe('encodeChords and decodeChords', () => {
    it('leaves the defaults out of the link', () => {
      expect(encodeChords(DEFAULT_CHORDS_SETTINGS).toString()).toBe('');
    });

    it('keeps a chosen name with # and / through the query string', () => {
      const params = encodeChords({ shape: [3, 1, 2, 2, 3, null], as: 'C#m7/F' });
      const decoded = decodeChords(new URLSearchParams(params.toString()));
      expect(decoded).toEqual({ shape: [3, 1, 2, 2, 3, null], as: 'C#m7/F' });
    });

    it('falls back to C for a malformed shape', () => {
      expect(decodeChords(new URLSearchParams('frets=abc')).shape).toEqual(
        DEFAULT_CHORDS_SETTINGS.shape
      );
    });
  });
});
