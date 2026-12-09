import { describe, expect, it } from 'vitest';
import { SUBDIVISIONS } from '../constants';
import { clampBpm } from '@/shared/utils/tempo';
import { clicksForBeat, formatTimer, recordTap, tapTempo, tempoMarking } from './metronome';

const byId = (id: string) => SUBDIVISIONS.find((subdivision) => subdivision.id === id)!;

describe('subdivisions', () => {
  it('fill exactly one beat and have unique ids', () => {
    for (const subdivision of SUBDIVISIONS) {
      const total = subdivision.notes.reduce((sum, note) => sum + note.duration, 0);
      expect(total, subdivision.id).toBeCloseTo(1);
    }
    expect(new Set(SUBDIVISIONS.map((s) => s.id)).size).toBe(SUBDIVISIONS.length);
  });
});

describe('clicksForBeat', () => {
  it('accents only the first beat when asked', () => {
    expect(clicksForBeat(0, true, byId('quarter'))).toEqual([{ offset: 0, kind: 'accent' }]);
    expect(clicksForBeat(1, true, byId('quarter'))).toEqual([{ offset: 0, kind: 'beat' }]);
    expect(clicksForBeat(0, false, byId('quarter'))).toEqual([{ offset: 0, kind: 'beat' }]);
  });

  it('clicks the subdivision notes after the beat', () => {
    const offsets = clicksForBeat(1, true, byId('eighth-two-sixteenths')).map((c) => c.offset);
    expect(offsets).toEqual([0, 0.5, 0.75]);
  });

  it('keeps the beat click and skips rests', () => {
    expect(clicksForBeat(2, true, byId('offbeat'))).toEqual([
      { offset: 0, kind: 'beat' },
      { offset: 0.5, kind: 'subdivision' },
    ]);
    const swing = clicksForBeat(2, true, byId('swing')).map((c) => c.offset);
    expect(swing).toHaveLength(2);
    expect(swing[1]).toBeCloseTo(2 / 3);
  });

  it('clicks the beat and the last two triplet notes for triplet offbeats', () => {
    const clicks = clicksForBeat(1, true, byId('triplet-offbeats'));
    expect(clicks.map((c) => c.kind)).toEqual(['beat', 'subdivision', 'subdivision']);
    expect(clicks[1].offset).toBeCloseTo(1 / 3);
    expect(clicks[2].offset).toBeCloseTo(2 / 3);
  });
});

describe('tap tempo', () => {
  it('needs two taps', () => {
    expect(tapTempo(recordTap([], 1000))).toBeUndefined();
  });

  it('averages the gaps between taps', () => {
    const taps = [0, 500, 1000, 1500].reduce<number[]>((acc, t) => recordTap(acc, t), []);
    expect(tapTempo(taps)).toBe(120);
  });

  it('starts over after a long pause', () => {
    expect(recordTap([0, 500], 5000)).toEqual([5000]);
  });

  it('keeps only the recent taps', () => {
    const taps = [0, 1000, 2000, 2500, 3000, 3500, 4000].reduce<number[]>(
      (acc, t) => recordTap(acc, t),
      []
    );
    expect(taps).toEqual([2000, 2500, 3000, 3500, 4000]);
    expect(tapTempo(taps)).toBe(120);
  });

  it('stays in range', () => {
    expect(tapTempo([0, 10])).toBe(240);
    expect(clampBpm(0)).toBe(1);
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

describe('formatTimer', () => {
  it('shows minutes and padded seconds, rounding up', () => {
    expect(formatTimer(300)).toBe('5:00');
    expect(formatTimer(59.2)).toBe('1:00');
    expect(formatTimer(9)).toBe('0:09');
    expect(formatTimer(-1)).toBe('0:00');
  });
});
