import { describe, it, expect } from 'vitest';
import { inversionFromKey, isNotAShortcut } from './useVoicingKeyboard';

describe('inversionFromKey', () => {
  it('maps the number row to inversions, up to the inversion count', () => {
    expect(inversionFromKey({ code: 'Digit1', key: '1' }, 3)).toBe(0);
    expect(inversionFromKey({ code: 'Digit4', key: '4' }, 4)).toBe(3);
    expect(inversionFromKey({ code: 'Digit4', key: '4' }, 3)).toBeUndefined();
    expect(inversionFromKey({ code: 'Digit0', key: '0' }, 3)).toBeUndefined();
  });

  it('reads the physical key when Shift changes the character', () => {
    expect(inversionFromKey({ code: 'Digit2', key: '@' }, 3)).toBe(1);
  });

  it('falls back to the character for keys outside the number row', () => {
    expect(inversionFromKey({ code: 'Numpad3', key: '3' }, 3)).toBe(2);
    expect(inversionFromKey({ code: 'KeyN', key: 'n' }, 3)).toBeUndefined();
  });
});

describe('isNotAShortcut', () => {
  /** A keydown dispatched on a fresh `tag` element, as a window listener sees it */
  const keyOn = (tag: string, init: KeyboardEventInit = {}) => {
    const element = document.createElement(tag);
    document.body.append(element);
    let seen: KeyboardEvent | undefined;
    element.addEventListener('keydown', (event) => (seen = event));
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, ...init })
    );
    element.remove();
    return seen!;
  };

  it('leaves keys typed into form fields alone, a focused menu included', () => {
    expect(isNotAShortcut(keyOn('select'))).toBe(true);
    expect(isNotAShortcut(keyOn('input'))).toBe(true);
    expect(isNotAShortcut(keyOn('textarea'))).toBe(true);
  });

  it('leaves Ctrl, Cmd and Alt combinations to the browser', () => {
    expect(isNotAShortcut(keyOn('div', { altKey: true }))).toBe(true);
    expect(isNotAShortcut(keyOn('div', { metaKey: true }))).toBe(true);
    expect(isNotAShortcut(keyOn('div', { ctrlKey: true }))).toBe(true);
  });

  it('takes plain and Shift keys on the page', () => {
    expect(isNotAShortcut(keyOn('div'))).toBe(false);
    expect(isNotAShortcut(keyOn('div', { shiftKey: true }))).toBe(false);
  });
});
