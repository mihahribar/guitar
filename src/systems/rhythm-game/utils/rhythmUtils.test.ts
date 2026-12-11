import { describe, it, expect } from 'vitest';
import { ALL_PATTERNS, EIGHTH_PATTERNS } from '../constants';
import type { BeatIndex, PanelIndex } from '../types';
import {
  getBeatCount,
  getNextBeat,
  getPatternNameOnBeat,
  getRandomChangeBeat,
  getRandomPatternExcept,
  randomPoolReducer,
  resizePanels,
  rhythmClicksForBeat,
  stepRandomChange,
} from './rhythmUtils';

describe('random change', () => {
  it('swaps each panel two beats before it plays', () => {
    const panels: PanelIndex[] = [0, 1, 2, 3];
    expect(panels.map((panel) => getRandomChangeBeat(panel, 4))).toEqual([2, 3, 0, 1]);
  });

  it('gives a two-beat bar one beat of warning', () => {
    expect([0, 1].map((panel) => getRandomChangeBeat(panel, 2))).toEqual([1, 0]);
  });

  it.each([2, 3, 4, 5, 8])('changes exactly one panel per bar in a bar of %i', (beatCount) => {
    // Back-to-back picks that land close together, or far apart, within the bar
    const picks: PanelIndex[] = [3, 0, 0, 2, 1, 3, 1, 2, 7, 4].map((pick) => pick % beatCount);
    let pickCount = 0;
    const versions = Array<number>(beatCount).fill(0);
    let pending: PanelIndex | null = null;
    const bars: number[][] = [];

    for (let n = 0; n < beatCount * picks.length; n++) {
      const beat: BeatIndex = n % beatCount;
      // The cycler does not report the first beat after start
      if (n > 0) {
        const step = stepRandomChange(beat, pending, beatCount, () => picks[pickCount++]);
        pending = step.pending;
        if (step.swap !== null) versions[step.swap]++;
      }
      if (beat === 0) bars.push([]);
      bars[bars.length - 1].push(versions[beat]);
    }

    for (let bar = 1; bar < bars.length; bar++) {
      const changed = bars[bar].filter((version, panel) => version !== bars[bar - 1][panel]);
      expect(changed).toHaveLength(1);
    }
  });

  it('never swaps a panel for the pattern it already shows', () => {
    for (const pattern of ALL_PATTERNS) {
      expect(getRandomPatternExcept(pattern)?.id).not.toBe(pattern.id);
    }
  });

  it('only swaps in patterns from the pool, and skips when there is nothing new', () => {
    const [quarter] = ALL_PATTERNS;
    for (let i = 0; i < 20; i++) {
      expect(EIGHTH_PATTERNS).toContain(getRandomPatternExcept(quarter, EIGHTH_PATTERNS));
    }
    expect(getRandomPatternExcept(quarter, [quarter])).toBeUndefined();
  });
});

describe('random pool', () => {
  const eighths = EIGHTH_PATTERNS.map((pattern) => pattern.id);

  it('toggles patterns, down to none', () => {
    const pool = randomPoolReducer(['quarter'], { type: 'TOGGLE_PATTERN', payload: 'triplet' });
    expect(pool).toEqual(['quarter', 'triplet']);
    expect(randomPoolReducer(pool, { type: 'TOGGLE_PATTERN', payload: 'quarter' })).toEqual([
      'triplet',
    ]);
    expect(randomPoolReducer(['triplet'], { type: 'TOGGLE_PATTERN', payload: 'triplet' })).toEqual(
      []
    );
  });

  it('selects all and none', () => {
    expect(randomPoolReducer(eighths, { type: 'SELECT_ALL' })).toEqual(
      ALL_PATTERNS.map((pattern) => pattern.id)
    );
    expect(randomPoolReducer(eighths, { type: 'SELECT_NONE' })).toEqual([]);
  });

  it('solos a pattern', () => {
    expect(randomPoolReducer(eighths, { type: 'SOLO_PATTERN', payload: 'quarter' })).toEqual([
      'quarter',
    ]);
  });

  it('fills a partly selected category, then clears it', () => {
    const filled = randomPoolReducer(['quarter', eighths[0]], {
      type: 'TOGGLE_CATEGORY',
      payload: 'eighths',
    });
    expect(filled).toEqual(['quarter', ...eighths]);
    expect(randomPoolReducer(filled, { type: 'TOGGLE_CATEGORY', payload: 'eighths' })).toEqual([
      'quarter',
    ]);
  });
});

describe('pattern names on a beat', () => {
  const find = (id: string) => ALL_PATTERNS.find((pattern) => pattern.id === id)!;

  it('counts sixteenths from the beat number', () => {
    expect(getPatternNameOnBeat(find('four-sixteenths'), 3)).toBe('3 e & a');
    expect(getPatternNameOnBeat(find('eighth-two-sixteenths'), 2)).toBe('2 · & a');
  });

  it('leaves names without a beat count alone', () => {
    expect(getPatternNameOnBeat(find('rest-three-sixteenths'), 4)).toBe('· e & a');
    expect(getPatternNameOnBeat(find('triplet'), 4)).toBe('Triplet');
  });
});

describe('rhythmClicksForBeat', () => {
  const rest = ALL_PATTERNS.find((pattern) => pattern.id === 'rest-three-sixteenths')!;

  it('clicks each played note at its place in the beat, skipping rests', () => {
    expect(rhythmClicksForBeat(rest, true, false)).toEqual([
      { offset: 0.25, kind: 'note' },
      { offset: 0.5, kind: 'note' },
      { offset: 0.75, kind: 'note' },
    ]);
  });

  it('adds the beat click on its own, and plays nothing with both off', () => {
    expect(rhythmClicksForBeat(rest, false, true)).toEqual([{ offset: 0, kind: 'beat' }]);
    expect(rhythmClicksForBeat(rest, false, false)).toEqual([]);
  });
});

describe('count of a beat', () => {
  const byId = (id: string) => ALL_PATTERNS.find((pattern) => pattern.id === id)!;
  const text = (id: string, beat: number) =>
    getBeatCount(byId(id), beat)
      .map(({ syllable, played }) => (played ? syllable : `(${syllable})`))
      .join(' ');

  it('counts from the beat number and brackets the rested syllables', () => {
    expect(text('quarter', 2)).toBe('2');
    expect(text('quarter-rest', 1)).toBe('(1)');
    expect(text('eighth-rest-eighth', 4)).toBe('(4) &');
    expect(text('eighth-two-sixteenths', 3)).toBe('3 (e) & a');
    expect(text('triplet-rest-middle', 1)).toBe('1 (trip) let');
  });
});

describe('beats of a run', () => {
  const run = (beatCount: number, length: number) => {
    const beats: number[] = [];
    let previous: number | null = null;
    for (let i = 0; i < length; i++) {
      previous = getNextBeat(previous, beatCount);
      beats.push(previous);
    }
    return beats;
  };

  it('counts in for one bar, then loops the panels', () => {
    expect(run(4, 10)).toEqual([-4, -3, -2, -1, 0, 1, 2, 3, 0, 1]);
    expect(run(3, 8)).toEqual([-3, -2, -1, 0, 1, 2, 0, 1]);
  });

  it('starts the bar again when it shrinks under the beat just played', () => {
    expect(getNextBeat(5, 4)).toBe(0);
  });
});

describe('beats in a bar', () => {
  const [quarter] = ALL_PATTERNS;
  const triplet = ALL_PATTERNS.find((pattern) => pattern.id === 'triplet')!;

  it('adds quarter notes at the end and removes from the end', () => {
    expect(resizePanels([triplet, triplet], 1)).toEqual([triplet, triplet, quarter]);
    expect(resizePanels([triplet, quarter, triplet], -1)).toEqual([triplet, quarter]);
  });

  it('keeps between two and eight beats', () => {
    expect(resizePanels([triplet, triplet], -1)).toHaveLength(2);
    expect(resizePanels(Array(8).fill(triplet), 1)).toHaveLength(8);
  });
});
