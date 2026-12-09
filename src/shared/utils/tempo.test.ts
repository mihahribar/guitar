import { describe, it, expect } from 'vitest';
import { clampBpm, MAX_BPM, MIN_BPM } from './tempo';

describe('clampBpm', () => {
  it('rounds to a whole tempo and keeps it in range', () => {
    expect(clampBpm(120.4)).toBe(120);
    expect(clampBpm(0)).toBe(MIN_BPM);
    expect(clampBpm(500)).toBe(MAX_BPM);
  });
});
