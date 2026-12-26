/**
 * The tab notation songs are written in, one string of tokens per bar.
 *
 * `8 5.5 3.7 2.6~ 4 r` reads: eighth notes from here, A string fret 5, G string
 * fret 7, B string fret 6 with vibrato, then a quarter rest. Strings count from
 * 1, the high E. `+` stacks notes and `x` is a muted string. After a length, `d`
 * dots it and `t` makes it a triplet. `=` before a note ties it to the last one.
 * `3/8` at the start of a bar gives it another length than the rest of the song.
 * After a note, `h`, `p` and `/` join it to the next one, `b` bends it up a whole
 * step, `q` a half step, `r` lets the bend down again and `~` adds vibrato. In a
 * stack only the last note bends, e.g. the G string in `2.15+3.14b`.
 */

import type { StringIndex } from '@/shared/types/core';
import type { Meter } from '../types';

type Technique = 'h' | 'p' | '/' | 'b' | 'q' | 'r' | '~';

interface TabNote {
  stringIndex: StringIndex;
  /** `null` is a muted string */
  fret: number | null;
}

export interface TabEvent {
  /** Ticks from the start of the bar */
  start: number;
  /** Length in ticks */
  length: number;
  /** Written length: 1 is a whole note, 16 a sixteenth */
  value: number;
  dotted: boolean;
  triplet: boolean;
  /** Empty for a rest */
  notes: TabNote[];
  /** Held over from the last note, not played again */
  tied: boolean;
  techniques: readonly Technique[];
}

/** Ticks in a quarter note, a number that sixteenths and triplets both divide; a 32nd is one and a half */
export const BEAT = 12;

const EVENT = /^(=)?([1-6]\.(?:\d{1,2}|x)(?:\+[1-6]\.(?:\d{1,2}|x))*)([hp/bqr~]*)$/;

/** Ticks in a bar of a time signature such as `6/8` */
export function meterLength(meter: string): number {
  const [count, unit] = meter.split('/').map(Number);
  return (count * 4 * BEAT) / unit;
}

/** Ticks in a whole bar */
export function barLength(events: readonly TabEvent[]): number {
  const last = events.at(-1);
  return last ? last.start + last.length : 0;
}

/** The bar's events; throws on a token it can't read or a bar that isn't full */
export function parseBar(source: string, meter: Meter): TabEvent[] {
  const events: TabEvent[] = [];
  let written = { value: 4, dotted: false, triplet: false };
  let start = 0;
  let full = meterLength(meter);
  for (const token of source.trim().split(/\s+/)) {
    if (start === 0 && /^\d\/\d$/.test(token)) {
      full = meterLength(token);
      continue;
    }
    const duration = token.match(/^(1|2|4|8|16|32)([dt])?$/);
    if (duration) {
      written = {
        value: Number(duration[1]),
        dotted: duration[2] === 'd',
        triplet: duration[2] === 't',
      };
      continue;
    }
    const match = token.match(EVENT);
    if (token !== 'r' && !match) throw new Error(`Unknown tab token "${token}" in "${source}"`);
    const notes = (match?.[2].split('+') ?? []).map((note): TabNote => {
      const [string, fret] = note.split('.');
      return {
        stringIndex: (Number(string) - 1) as StringIndex,
        fret: fret === 'x' ? null : Number(fret),
      };
    });
    const scale = written.dotted ? 3 / 2 : written.triplet ? 2 / 3 : 1;
    const length = ((4 * BEAT) / written.value) * scale;
    events.push({
      start,
      length,
      ...written,
      notes,
      tied: match?.[1] === '=',
      techniques: [...(match?.[3] ?? '')] as Technique[],
    });
    start += length;
  }
  if (start !== full) throw new Error(`Bar "${source}" lasts ${start} of ${full}`);
  return events;
}

/** Which of a bar's chords sounds at a tick, when they share the bar evenly */
export function slotAt(chordCount: number, tick: number, events: readonly TabEvent[]): number {
  const slot = Math.floor((tick * chordCount) / barLength(events));
  return Math.max(0, Math.min(chordCount - 1, slot));
}

/** Semitones a note of the event is bent up, by its place in `notes` */
export function bendOf({ notes, techniques }: TabEvent, index: number): number {
  if (index !== notes.length - 1) return 0;
  if (techniques.includes('b')) return 2;
  return techniques.includes('q') ? 1 : 0;
}

const VALUE_NAMES: Record<number, string> = {
  1: 'whole',
  2: 'half',
  4: 'quarter',
  8: 'eighth',
  16: 'sixteenth',
  32: 'thirty-second',
};

const TECHNIQUE_NAMES: Record<Technique, string> = {
  h: ', hammer on',
  p: ', pull off',
  '/': ', slide to the next',
  b: ', bend up a whole step',
  q: ', bend up a half step',
  r: ', let the bend down',
  '~': ', vibrato',
};

/** The bar in words, e.g. `eighth: string 5 fret 5; quarter: rest` */
export function describeBar(events: readonly TabEvent[]): string {
  return events
    .map(({ value, dotted, triplet, notes, tied, techniques }) => {
      const length = `${dotted ? 'dotted ' : triplet ? 'triplet ' : ''}${VALUE_NAMES[value]}`;
      const played = notes.map(({ stringIndex, fret }) =>
        fret === null ? `string ${stringIndex + 1} muted` : `string ${stringIndex + 1} fret ${fret}`
      );
      return `${length}: ${played.join(' and ') || 'rest'}${tied ? ', held' : ''}${techniques.map((t) => TECHNIQUE_NAMES[t]).join('')}`;
    })
    .join('; ');
}
