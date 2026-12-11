import { describe, it, expect } from 'vitest';
import { clampBpm, MAX_BPM, MIN_BPM, tempoMarking } from './tempo';

describe('clampBpm', () => {
  it('rounds to a whole tempo and keeps it in range', () => {
    expect(clampBpm(120.4)).toBe(120);
    expect(clampBpm(0)).toBe(MIN_BPM);
    expect(clampBpm(500)).toBe(MAX_BPM);
  });
});

describe('tempoMarking', () => {
  it('names the band a tempo falls in, edges included', () => {
    expect(tempoMarking(1)).toBe('Larghissimo');
    expect(tempoMarking(60)).toBe('Adagio');
    expect(tempoMarking(61)).toBe('Adagietto');
    expect(tempoMarking(120)).toBe('Allegro');
    expect(tempoMarking(240)).toBe('Prestissimo');
  });
});
