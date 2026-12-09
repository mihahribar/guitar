import { describe, it, expect } from 'vitest';
import { patternFromKey } from './useSelectionKeyboard';

describe('patternFromKey', () => {
  it('maps the number row to patterns, up to the count', () => {
    expect(patternFromKey({ code: 'Digit1', key: '1' }, 3)).toBe(0);
    expect(patternFromKey({ code: 'Digit4', key: '4' }, 4)).toBe(3);
    expect(patternFromKey({ code: 'Digit4', key: '4' }, 3)).toBeUndefined();
    expect(patternFromKey({ code: 'Digit0', key: '0' }, 3)).toBeUndefined();
  });

  it('reads the physical key when Shift changes the character', () => {
    expect(patternFromKey({ code: 'Digit2', key: '@' }, 3)).toBe(1);
  });

  it('falls back to the character for keys outside the number row', () => {
    expect(patternFromKey({ code: 'Numpad3', key: '3' }, 3)).toBe(2);
    expect(patternFromKey({ code: 'KeyN', key: 'n' }, 3)).toBeUndefined();
  });
});
