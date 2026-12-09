import { describe, it, expect } from 'vitest';
import { isNotAShortcut } from './shortcuts';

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
