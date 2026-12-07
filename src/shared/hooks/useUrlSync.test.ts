import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { URL_WRITE_DELAY_MS, useUrlSync } from './useUrlSync';

describe('useUrlSync', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('writes once after a burst of changes, such as a slider drag', () => {
    vi.useFakeTimers();
    const replaceState = vi.spyOn(window.history, 'replaceState');
    const { rerender } = renderHook(({ bpm }) => useUrlSync(new URLSearchParams({ bpm })), {
      initialProps: { bpm: '100' },
    });
    for (let bpm = 101; bpm <= 200; bpm++) {
      rerender({ bpm: String(bpm) });
      vi.advanceTimersByTime(16);
    }
    expect(replaceState).not.toHaveBeenCalled();

    vi.advanceTimersByTime(URL_WRITE_DELAY_MS);
    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(window.location.search).toBe('?bpm=200');
  });

  it('keeps the page running when the browser refuses the write', () => {
    vi.useFakeTimers();
    vi.spyOn(window.history, 'replaceState').mockImplementation(() => {
      throw new DOMException('Too many calls', 'SecurityError');
    });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderHook(() => useUrlSync(new URLSearchParams({ bpm: '90' })));
    expect(() => vi.advanceTimersByTime(URL_WRITE_DELAY_MS)).not.toThrow();
  });
});
