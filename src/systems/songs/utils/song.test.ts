import { describe, expect, it } from 'vitest';
import { getNoteAtFret } from '@/shared/utils/musicTheory';
import { SONGS } from '../constants/songs';
import { NOTHING_ELSE_MATTERS } from '../constants/nothingElseMatters';
import { SULTANS_OF_SWING as song } from '../constants/sultansOfSwing';
import type { Meter } from '../types';
import { chordById, chordPitchClasses, scaleBox, songNeck } from './song';
import { outsideNotes } from './outside';
import { barLength, parseBar, slotAt } from './tab';

const pitchClassesOf = (notes: readonly { stringIndex: number; fret: number }[]) =>
  new Set(notes.map(({ stringIndex, fret }) => getNoteAtFret(stringIndex, fret)));

describe('parseBar', () => {
  it('reads lengths, chords, rests, mutes, ties and techniques', () => {
    const bar = parseBar('4d 5.10br 8 r 4t 4.x+3.7 =3.7 3.7', '4/4');
    expect(bar.map(({ start, length }) => [start, length])).toEqual([
      [0, 18],
      [18, 6],
      [24, 8],
      [32, 8],
      [40, 8],
    ]);
    expect(bar[0]).toMatchObject({ techniques: ['b', 'r'], dotted: true });
    expect(bar[1].notes).toEqual([]);
    expect(bar[2].notes).toEqual([
      { stringIndex: 3, fret: null },
      { stringIndex: 2, fret: 7 },
    ]);
    expect(bar.map(({ tied }) => tied)).toEqual([false, false, false, true, false]);
  });

  it('rejects an unknown token and a bar that is not full', () => {
    expect(() => parseBar('4 7.3 r r r', '4/4')).toThrow('Unknown tab token');
    expect(() => parseBar('4 r r r', '4/4')).toThrow('lasts 36');
    expect(barLength(parseBar('4 r r r', '6/8'))).toBe(36);
    expect(barLength(parseBar('3/8 8 r r r', '6/8'))).toBe(18);
  });
});

describe('slotAt', () => {
  it('shares a bar evenly between its chords', () => {
    const slots = (count: number, bar: string, meter: Meter, ticks: number[]) =>
      ticks.map((tick) => slotAt(count, tick, parseBar(bar, meter)));
    expect(slots(1, '1 r', '4/4', [47])).toEqual([0]);
    expect(slots(2, '1 r', '4/4', [0, 23, 24, 47])).toEqual([0, 0, 1, 1]);
    expect(slots(2, '2d r', '6/8', [0, 17, 18, 35])).toEqual([0, 0, 1, 1]);
  });
});

describe.each(SONGS)('$title', (song) => {
  it('draws every chord with its own tones only, and all of them', () => {
    for (const chord of song.chords) {
      const sounding = chord.shape.flatMap((fret, stringIndex) =>
        fret === null ? [] : [{ stringIndex, fret }]
      );
      expect([...pitchClassesOf(sounding)].sort(), chord.id).toEqual(
        [...chordPitchClasses(chord).keys()].sort()
      );
    }
  });

  it('writes every study in the notes of its part', () => {
    for (const part of song.parts) {
      const allowed = new Set([
        ...part.scales.flatMap((scale) => [...pitchClassesOf(scaleBox(scale).notes)]),
        ...part.bars.flat().flatMap((id) => [...chordPitchClasses(chordById(song, id)).keys()]),
      ]);
      for (const bar of part.study.bars) {
        for (const { stringIndex, fret } of parseBar(bar, song.meter).flatMap(
          ({ notes }) => notes
        )) {
          if (fret === null) continue;
          expect(allowed.has(getNoteAtFret(stringIndex, fret)), `${part.id}: ${bar}`).toBe(true);
        }
      }
    }
  });

  it('points every block of the form at a part', () => {
    const ids = song.parts.map(({ id }) => id);
    for (const { partIds } of song.form) {
      for (const id of partIds) expect(ids).toContain(id);
    }
  });

  it('gives every part as many bars of tab as it has room for in the form', () => {
    const total = song.form.reduce((sum, { bars }) => sum + bars, 0);
    for (const { id, leadBars, bars } of song.parts) {
      const [first, last] = leadBars;
      expect((last - first + 1) % bars.length, id).toBe(0);
      expect(last, id).toBeLessThanOrEqual(total);
    }
  });
});

describe('songNeck', () => {
  it('marks the C# of A major on the harmonic minor box', () => {
    const scale = song.parts.find(({ id }) => id === 'solo-1')!.scales[1];
    // C# on the high E string, fret 9
    expect(songNeck(scale, chordById(song, 'A')).neck.get('0-9')).toMatchObject({
      body: 'pattern',
      label: '3',
      rings: { scale: true },
    });
  });
});

describe('outsideNotes', () => {
  const [pentatonic, harmonic] = song.parts.find(({ id }) => id === 'solo-1')!.scales;
  const explain = (bar: string, chord: string, scale = pentatonic) =>
    outsideNotes(song, scale, [parseBar(bar, '4/4')], [[chordById(song, chord)]]).map(
      ({ note, why }) => `${note}. ${why}`
    );

  it('leaves notes of the scale alone, mutes and ties included', () => {
    expect(explain('4 1.10 1.13 1.x =1.9', 'Dm')).toEqual([]);
    expect(explain('1 1.9', 'A', harmonic)).toEqual([]);
  });

  it('names the chord tone', () => {
    expect(explain('1 1.9', 'A')).toEqual(['C♯. The third of A, the chord under it.']);
  });

  it('judges a bend by the note it reaches', () => {
    expect(explain('1 3.4b', 'A')).toEqual([
      'C♯. The third of A, the chord under it. You reach it by bending up from B.',
    ]);
    expect(explain('1 2.11b', 'Dm')[0]).toMatch(/^B♭\. Only the start of a bend.*C, /);
  });

  it('tells a note of the key from a passing note', () => {
    expect(explain('1 1.12', 'Dm')[0]).toMatch(/^E\. Still in the key/);
    expect(explain('2 2.9 2.10', 'A')).toEqual([
      'G♯. A passing note, one fret from A, which comes next.',
    ]);
  });

  it('explains a slide by where it goes, and a 9th by its chord', () => {
    expect(explain('2 3.6/ 3.10', 'C')[0]).toMatch(/start of a slide.*to F\.$/);
    expect(explain('2 2.12 2.5', 'A')[0]).toMatch(/^B\. Outside the key, and the 9th of A/);
  });

  it('sees the next melody note past the notes between', () => {
    // G sharp, two notes of the chord, then A on the same string
    const [found] = outsideNotes(
      song,
      pentatonic,
      [parseBar('8t 2.9 3.9 4.7 2.10 r r 2 r', '4/4')],
      [[chordById(song, 'A')]]
    );
    expect(found.why).toBe('A passing note, one fret from A, which comes next on the same string.');
  });

  it('names Dorian for the major IV of a minor key', () => {
    const chorus = NOTHING_ELSE_MATTERS.parts.find(({ id }) => id === 'chorus')!;
    const [found] = outsideNotes(
      NOTHING_ELSE_MATTERS,
      chorus.scales[0],
      [parseBar('2d 2.2', '6/8')],
      [[chordById(NOTHING_ELSE_MATTERS, 'A')]]
    );
    expect(found).toMatchObject({ note: 'C♯', source: { root: 'E', scaleId: 'dorian' } });
  });

  it('bends only the last note of a stack', () => {
    // D stays and B bends to C sharp; with both bent there would be an E too
    expect(explain('1 2.3+3.4b', 'A').map((text) => text.slice(0, 2))).toEqual(['C♯']);
  });

  it('names the scale a note comes from, and none for a passing note', () => {
    const source = (bar: string, chord: string, scale = pentatonic) =>
      outsideNotes(song, scale, [parseBar(bar, '4/4')], [[chordById(song, chord)]])[0].source;
    expect(source('1 1.12', 'Dm')).toMatchObject({ root: 'D', scaleId: 'minor', box: 'E' });
    // C sharp needs A major under it, which rules out natural minor
    expect(source('1 1.9', 'A')).toMatchObject({ scaleId: 'harmonic-minor', box: 'E' });
    expect(source('1 2.12', 'A')).toMatchObject({ scaleId: 'melodic-minor' });
    expect(source('1 1.8', 'C', harmonic)).toMatchObject({ scaleId: 'minor' });
    expect(source('2 2.9 2.10', 'A')).toBeUndefined();
  });

  it('marks the note in the box of the scale it comes from', () => {
    const [found] = outsideNotes(
      song,
      pentatonic,
      [parseBar('1 1.9', '4/4')],
      [[chordById(song, 'A')]]
    );
    const { neck } = songNeck(found.source!, undefined, undefined, found);
    expect(neck.get('0-9')).toMatchObject({ body: 'pattern', label: 'C♯' });
  });

  it('follows the chord change inside a bar', () => {
    const [found] = outsideNotes(
      song,
      pentatonic,
      [parseBar('2 1.12 1.12', '4/4')],
      [[chordById(song, 'Dm'), chordById(song, 'C')]]
    ).slice(1);
    expect(found.why).toBe('The third of C, the chord under it.');
  });
});
