import { describe, expect, it } from 'vitest';
import { SULTANS_OF_SWING as song } from '../constants/sultansOfSwing';
import { chordById } from './song';
import { parseBar } from './tab';
import { findTriads, triadHref, triadNeck } from './triads';

/** Bars as `[tab, chord ids]` */
const find = (...bars: [string, string[]][]) =>
  findTriads(
    bars.map(([tab]) => parseBar(tab, '4/4')),
    bars.map(([, ids]) => ids.map((id) => chordById(song, id)))
  );
const spansOf = (...bars: [string, string[]][]) =>
  find(...bars).map(({ label, runs }) => [label, runs.map(({ spans }) => spans)]);

describe('findTriads', () => {
  it('finds an arpeggio and a stacked triad', () => {
    expect(find(['4 1.10 2.10 3.10 r', ['Dm']])).toMatchObject([
      { label: 'Dm', stacked: false, why: 'The notes of Dm, the chord under it.' },
    ]);
    expect(find(['2 2.6+3.5+4.7 r', ['F']])).toMatchObject([{ label: 'F', stacked: true }]);
  });

  it('needs all three tones, with no other note or beat of silence between them', () => {
    expect(find(['4 1.10 2.10 1.10 r', ['Dm']])).toEqual([]);
    expect(find(['4 1.10 2.10 2.8 3.10', ['Dm']])).toEqual([]);
    expect(find(['4 1.10 2.10 r 3.10', ['Dm']])).toEqual([]);
    expect(find(['8 1.10 r 2.10 3.x 2 3.10', ['Dm']])).toHaveLength(1);
  });

  it('reads a bend as the note it reaches', () => {
    // G bent up a whole step is A
    expect(find(['4 1.10 3.12b 3.10 r', ['Dm']])).toMatchObject([{ label: 'Dm' }]);
  });

  it('gives notes two arpeggios share to the chord under them, across bar lines', () => {
    expect(
      spansOf(
        ['8 1.13 1.10 2.10 1.10 1.13 1.10 2.10 1.10', ['Dm']],
        ['8 1.13 1.10 2.11 1.10 1.13 1.10 2.13 1.12', ['Bb']],
        ['8 1.15 1.12 2.13 1.12 2 r', ['C']]
      )
    ).toEqual([
      ['Dm', [[{ bar: 0, from: 0, to: 42 }]]],
      ['B♭', [[{ bar: 1, from: 0, to: 30 }]]],
      [
        'C',
        [
          [
            { bar: 1, from: 36, to: 42 },
            { bar: 2, from: 0, to: 18 },
          ],
        ],
      ],
    ]);
  });

  it('says what a triad adds to another chord, and when it is early', () => {
    const [over] = find(['4 2.6+3.5+4.7 r 2 r', ['Dm']]);
    expect(over.why).toBe('Over Dm it shares F and A with the chord and adds C, the ♭7th.');
    const [early] = find(['2 r 4 r 2.6+3.5+4.7', ['C']], ['1 r', ['F']]);
    expect(early.why).toBe('Early. The chord is still C, and F comes next.');
  });

  it('explains a run by its own chord when that is under any of it', () => {
    const [run] = find(
      ['2 r 4 r 8 2.10 1.10', ['C']],
      ['8 1.13 1.10 2.10 1.10 2 1.13', ['Dm', 'C']]
    );
    expect(run).toMatchObject({ label: 'Dm', why: 'The notes of Dm, the chord under it.' });
    expect(run.runs[0]).toMatchObject({ bar: 1, slot: 0 });
  });

  it('shows the played shape and links to the same one on the Triads page', () => {
    const [triad] = find(['1 2.6+3.5+4.7', ['F']]);
    const picked = { triad, run: triad.runs[0] };
    const { neck, range } = triadNeck(picked);
    expect(range).toEqual([5, 8]);
    expect(neck.get('1-6')).toMatchObject({ label: 'R' });
    expect(triadHref(picked)).toBe('/triads/?key=F&q=major&inv=1&sets=DGB&at=5');
  });
});
