import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { DETAILS_STORAGE_KEY, useDetailsOpen } from './detailsOpen';

describe('useDetailsOpen', () => {
  beforeEach(() => localStorage.clear());

  it('starts closed for a new player', () => {
    const { result } = renderHook(() => useDetailsOpen());
    expect(result.current[0]).toBe(false);
  });

  it('remembers the choice for the next page', () => {
    const first = renderHook(() => useDetailsOpen());
    act(() => first.result.current[1]());
    expect(localStorage.getItem(DETAILS_STORAGE_KEY)).toBe('open');

    const next = renderHook(() => useDetailsOpen());
    expect(next.result.current[0]).toBe(true);
  });
});
