import { describe, expect, it } from 'vitest';
import { SULTANS_OF_SWING as song } from '../constants/sultansOfSwing';
import { bestScales, tabOf } from './partTab';
import { chordById } from './song';
import { parseBar } from './tab';

const partOf = (id: string) => song.parts.find((part) => part.id === id)!;
const best = (partId: string, ...bars: [string, string][]) => {
  const part = partOf(partId);
  const { main, over } = bestScales(song, part, {
    bars: bars.map(([tab]) => parseBar(tab, '4/4')),
    chords: bars.map(([, id]) => [chordById(song, id)]),
  });
  return {
    main: part.scales[main].scaleId,
    over: (id: string) => part.scales[over(chordById(song, id))].scaleId,
  };
};

describe('bestScales', () => {
  it('picks the scale that leaves out the fewest notes', () => {
    // B flat is in D natural minor and not in F major pentatonic
    const { main, over } = best('lift', ['1 2.11', 'Bb-6']);
    expect(main).toBe('minor');
    // Nothing is played over F, so it stays on the scale that fits the part
    expect(over('F')).toBe('minor');
  });

  it('moves to harmonic minor for a C sharp over A, and stays for the rest', () => {
    const { main, over } = best('solo-1', ['4 1.8 1.12 2.11 1.8', 'Dm'], ['1 1.9', 'A']);
    expect(main).toBe('minor');
    expect(over('A')).toBe('harmonic-minor');
    expect(over('Dm')).toBe('minor');
  });

  it('breaks a tie with the notes of the chord', () => {
    // Nothing is played over A, but only harmonic minor has its C sharp
    expect(best('solo-1', ['1 1.12', 'Dm']).over('A')).toBe('harmonic-minor');
  });
});

describe('tabOf', () => {
  it('shows the study without a lead, each bar over its own chords', () => {
    const { firstBar, bars, partBars } = tabOf(song, partOf('lift'), null);
    expect(firstBar).toBe(1);
    expect(bars).toHaveLength(4);
    expect(partBars).toEqual([0, 2, 4, 6]);
  });
});
