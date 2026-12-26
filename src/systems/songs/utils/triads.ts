/**
 * Finds the triads in a tab: notes struck together or one after another that
 * spell a whole triad with no other note between them.
 */

import { STRING_SETS, TRIAD_QUALITIES } from '@/shared/constants/triads';
import type { StringIndex } from '@/shared/types/core';
import type { TriadQuality } from '@/shared/types/triads';
import { mod, notePosition, pitchClass, spellNote } from '@/shared/utils/keys';
import { getNoteAtFret } from '@/shared/utils/musicTheory';
import { buildNeckDots, type NeckDot } from '@/shared/utils/neckDots';
import { fretKey } from '@/shared/utils/fretPositions';
import { encodeRoot } from '@/shared/utils/urlParams';
import { pathForPage } from '@/app/navigation/pages';
import { MUSIC_COLORS } from '../constants/colors';
import type { SongChord } from '../types';
import { chordLabel, chordPitchClasses } from './song';
import { BEAT, bendOf, slotAt, type TabEvent } from './tab';

interface TriadNote {
  stringIndex: StringIndex;
  fret: number;
  /** Heard pitch class, after any bend */
  pitchClass: number;
  /** What it is in the triad, e.g. `♭3` */
  role: string;
}

/** One time the triad is played */
interface TriadRun {
  /** Where the chord under most of it begins: a bar's index, and which of its chords */
  bar: number;
  slot: number;
  /** Where to draw it: the start ticks of its first and last note in each bar */
  spans: { bar: number; from: number; to: number }[];
  /** Every place it is played, low string first */
  notes: TriadNote[];
}

/** A triad over one chord, with every time it is played that way */
export interface FoundTriad {
  id: string;
  /** e.g. `B♭` or `Dm` */
  label: string;
  root: number;
  quality: TriadQuality;
  /** Struck together, not note by note */
  stacked: boolean;
  why: string;
  runs: TriadRun[];
}

/** A triad picked to look at, and which time it is played */
export interface PickedTriad {
  triad: FoundTriad;
  run: TriadRun;
}

interface Step {
  bar: number;
  start: number;
  notes: { stringIndex: StringIndex; fret: number; pitchClass: number }[];
  chord: SongChord;
  slot: number;
  /** A beat or more of silence came before it */
  afterRest: boolean;
}

interface Candidate {
  root: number;
  quality: TriadQuality;
  tones: ReadonlyMap<number, string>;
}

/** Augmented is left out: its three spellings are the same notes */
const TRIADS: readonly Candidate[] = (['major', 'minor', 'diminished'] as const).flatMap(
  (quality) =>
    Array.from({ length: 12 }, (_, root) => {
      const { intervals, toneLabels } = TRIAD_QUALITIES[quality];
      return {
        root,
        quality,
        tones: new Map(intervals.map((interval, i) => [mod(root + interval, 12), toneLabels[i]])),
      };
    })
);

const SUFFIXES: Record<TriadQuality, string> = {
  major: '',
  minor: 'm',
  diminished: '°',
  augmented: '+',
};

/** What a note adds to a chord, by semitones above its root */
const ADDED = [
  'root',
  '♭9th',
  '9th',
  'minor third',
  'major third',
  '11th',
  '♭5th',
  'fifth',
  '♭6th',
  '6th',
  '♭7th',
  'major 7th',
];

/** Steps on the line of fifths from the root to each tone, for spelling them */
const FIFTHS: Record<TriadQuality, readonly number[]> = {
  major: [0, 4, 1],
  minor: [0, -3, 1],
  diminished: [0, -3, -6],
  augmented: [0, 4, 8],
};

/** The root's place on the line of fifths, spelled so the triad needs the fewest accidentals */
function rootPosition(root: number, quality: TriadQuality): number {
  const cost = (position: number) =>
    FIFTHS[quality].reduce((sum, fifths) => sum + spellNote(position + fifths).length, 0);
  return Array.from({ length: 21 }, (_, i) => i - 8)
    .filter((position) => pitchClass(position) === root)
    .sort((a, b) => cost(a) - cost(b))[0];
}

const rootOf = (chord: SongChord) => pitchClass(notePosition(chord.root) ?? 0);

/** The notes in the order they sound; mutes and ties add no new note */
function stepsOf(
  bars: readonly (readonly TabEvent[])[],
  chords: readonly (readonly SongChord[])[]
): Step[] {
  const steps: Step[] = [];
  let silence = 0;
  bars.forEach((events, bar) => {
    for (const event of events) {
      const notes = event.notes.flatMap(({ stringIndex, fret }, index) =>
        fret === null
          ? []
          : [
              {
                stringIndex,
                fret,
                pitchClass: mod(getNoteAtFret(stringIndex, fret) + bendOf(event, index), 12),
              },
            ]
      );
      if (event.tied) {
        silence = 0;
        continue;
      }
      if (notes.length === 0) {
        silence += event.length;
        continue;
      }
      const slot = slotAt(chords[bar].length, event.start, events);
      steps.push({
        bar,
        start: event.start,
        notes,
        chord: chords[bar][slot],
        slot,
        afterRest: silence >= BEAT,
      });
      silence = 0;
    }
  });
  return steps;
}

interface Window {
  from: number;
  to: number;
  triad: Candidate;
}

/** True when the steps hold all three tones; their notes are known to fit the triad */
const isWhole = (steps: readonly Step[], { from, to, triad }: Window) =>
  new Set(steps.slice(from, to + 1).flatMap(({ notes }) => notes.map((note) => note.pitchClass)))
    .size === triad.tones.size;

/** The longest stretches that stay inside one triad and play all of it */
function windowsOf(steps: readonly Step[]): Window[] {
  return TRIADS.flatMap((triad) => {
    const windows: Window[] = [];
    let from = -1;
    for (let i = 0; i <= steps.length; i++) {
      const fits = i < steps.length && steps[i].notes.every((n) => triad.tones.has(n.pitchClass));
      if (from !== -1 && (!fits || steps[i].afterRest)) {
        windows.push({ from, to: i - 1, triad });
        from = -1;
      }
      if (fits && from === -1) from = i;
    }
    return windows.filter((window) => isWhole(steps, window));
  });
}

/**
 * Gives every step to one triad at most. Neighbouring arpeggios share notes, so
 * a shared note goes to the triad of the chord under it, then to the longer run.
 */
function settle(steps: readonly Step[], windows: readonly Window[]): Window[] {
  let open = [...windows];
  for (;;) {
    const owners = steps.map((step, i) =>
      open
        .filter(({ from, to }) => from <= i && i <= to)
        .sort(
          (a, b) =>
            Number(isChord(b.triad, step.chord)) - Number(isChord(a.triad, step.chord)) ||
            b.to - b.from - (a.to - a.from)
        )
        .at(0)
    );
    // The first unbroken stretch each window kept
    const kept = open.map((window) => {
      const from = owners.indexOf(window);
      let to = from;
      while (from !== -1 && owners[to + 1] === window) to++;
      return { window, from, to };
    });
    const broken = kept.filter(
      ({ window, from, to }) => from === -1 || !isWhole(steps, { ...window, from, to })
    );
    if (broken.length === 0) return kept.map(({ window, from, to }) => ({ ...window, from, to }));
    // Drop the shortest failed window alone, so its notes can save a neighbour
    const worst = broken.sort((a, b) => a.to - a.from - (b.to - b.from))[0].window;
    open = open.filter((window) => window !== worst);
  }
}

const isChord = ({ root, quality }: Candidate, chord: SongChord) =>
  root === rootOf(chord) && quality === (chord.quality === '7' ? 'major' : chord.quality);

/** The step to explain a run by: over its own chord if it is there, else over the commonest one */
function mainStep(run: readonly Step[], triad: Candidate): Step {
  const own = run.find(({ chord }) => isChord(triad, chord));
  if (own) return own;
  const count = ({ chord }: Step) => run.filter((step) => step.chord === chord).length;
  return run.reduce((best, step) => (count(step) > count(best) ? step : best));
}

/** The chord that follows a place in the tab, in the same bar or the next one */
function chordAfter({ bar, slot }: Step, chords: readonly (readonly SongChord[])[]) {
  return chords[bar][slot + 1] ?? chords[bar + 1]?.[0];
}

function listOf(names: readonly string[]): string {
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
}

/** Why the triad works over the chord: it is the chord, or what it shares and adds */
function whyOver(
  label: string,
  tones: readonly { pitchClass: number; name: string }[],
  chord: SongChord,
  next: SongChord | undefined
): string {
  const name = chordLabel(chord);
  const under = chordPitchClasses(chord);
  const shared = tones.filter((tone) => under.has(tone.pitchClass)).map((tone) => tone.name);
  const added = tones.filter((tone) => !under.has(tone.pitchClass));
  if (added.length === 0) return `The notes of ${name}, the chord under it.`;
  if (next && tones.every((tone) => chordPitchClasses(next).has(tone.pitchClass))) {
    return `Early. The chord is still ${name}, and ${label} comes next.`;
  }
  const extras = added.map(
    (tone) => `${tone.name}, the ${ADDED[mod(tone.pitchClass - rootOf(chord), 12)]}`
  );
  return shared.length === 0
    ? `Over ${name} it shares no note with the chord. It adds ${listOf(extras)}.`
    : `Over ${name} it shares ${listOf(shared)} with the chord and adds ${listOf(extras)}.`;
}

export function findTriads(
  bars: readonly (readonly TabEvent[])[],
  /** Chords of each bar, in the same order as `bars` */
  chords: readonly (readonly SongChord[])[]
): FoundTriad[] {
  const steps = stepsOf(bars, chords);
  const found = new Map<string, FoundTriad>();
  const windows = settle(steps, windowsOf(steps)).sort((a, b) => a.from - b.from);

  for (const { from, to, triad } of windows) {
    const run = steps.slice(from, to + 1);
    const { root, quality, tones } = triad;
    const main = mainStep(run, triad);
    const position = rootPosition(root, quality);
    const label = spellNote(position) + SUFFIXES[quality];
    const stacked = run.every(({ notes }) => notes.length > 1);
    const spelled = [...tones.keys()].map((pc, i) => ({
      pitchClass: pc,
      name: spellNote(position + FIFTHS[quality][i]),
    }));
    const why = whyOver(label, spelled, main.chord, chordAfter(main, chords));
    const id = `${label} ${stacked} ${why}`;
    const entry = found.get(id) ?? { id, label, root, quality, stacked, why, runs: [] };
    const spans: TriadRun['spans'] = [];
    for (const { bar, start } of run) {
      const last = spans.at(-1);
      if (last?.bar === bar) last.to = start;
      else spans.push({ bar, from: start, to: start });
    }
    const notes = new Map(
      run
        .flatMap((step) => step.notes)
        .map((note) => [
          `${note.stringIndex}-${note.fret}-${note.pitchClass}`,
          { ...note, role: tones.get(note.pitchClass)! },
        ])
    );
    entry.runs.push({
      bar: main.bar,
      slot: main.slot,
      spans,
      notes: [...notes.values()].sort((a, b) => b.stringIndex - a.stringIndex || a.fret - b.fret),
    });
    found.set(id, entry);
  }
  return [...found.values()];
}

/** The triad where it is played, on at least four frets */
export function triadNeck({ run }: PickedTriad): {
  neck: Map<string, NeckDot>;
  range: [number, number];
} {
  const frets = run.notes.map(({ fret }) => fret);
  const low = Math.min(...frets);
  const pattern = new Map(
    run.notes.map(({ stringIndex, fret, role }) => [
      fretKey(stringIndex, fret),
      {
        colors: [role === 'R' ? MUSIC_COLORS.root : MUSIC_COLORS.chord],
        label: role,
        key: role === 'R' ? 'R' : undefined,
      },
    ])
  );
  return { neck: buildNeckDots({ pattern }), range: [low, Math.max(low + 3, ...frets)] };
}

/** The Triads page on this triad, at the same shape when three neighbouring strings play it */
export function triadHref({ triad, run }: PickedTriad): string {
  const params = new URLSearchParams({ key: encodeRoot(triad.root), q: triad.quality });
  const low = run.notes[0];
  const set = STRING_SETS.find((entry) => entry.low === low.stringIndex);
  const close =
    run.notes.length === 3 &&
    run.notes.every((note, i) => note.stringIndex === low.stringIndex - i);
  if (triad.stacked && set && close) {
    const { toneLabels } = TRIAD_QUALITIES[triad.quality];
    params.set('inv', String(toneLabels.indexOf(low.role)));
    params.set('sets', set.label);
    params.set('at', String(Math.min(...run.notes.map(({ fret }) => fret))));
  }
  return `${pathForPage('triads')}?${params}`;
}
