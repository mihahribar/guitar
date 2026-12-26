/**
 * Finds the notes of a tab that leave the scale, and says why each one works:
 * it belongs to the chord, to the song's own key, or it leads into the next note.
 */

import type { StringIndex } from '@/shared/types/core';
import { mod, notePosition, pitchClass } from '@/shared/utils/keys';
import { getNoteAtFret, NOTE_NAMES } from '@/shared/utils/musicTheory';
import { degreeSemitones, scaleById, spellScale } from '@/shared/utils/scales';
import type { Song, SongChord, SongScale } from '../types';
import { boxBeside, chordLabel, chordPitchClasses, scaleName } from './song';
import { barLength, BEAT, bendOf, slotAt, type TabEvent } from './tab';

/** One reason a note leaves the scale, with every place it happens */
export interface OutsideNote {
  id: string;
  note: string;
  pitchClass: number;
  why: string;
  /** The scale it comes from, in the same place on the neck; none for a passing note */
  source?: SongScale;
  /** Indices of the bars it is in */
  bars: number[];
  /** Which chord of the first of those bars it is over */
  slot: number;
  /** Where it is in the tab, from `spotKey` */
  spots: ReadonlySet<string>;
}

export function spotKey(bar: number, start: number, stringIndex: StringIndex): string {
  return `${bar}-${start}-${stringIndex}`;
}

const ROLE_NAMES: Record<string, string> = {
  R: 'root',
  '3': 'third',
  '♭3': 'minor third',
  '5': 'fifth',
  '♭7': 'minor seventh',
};

/** Pitch classes of a scale and how the scale spells them */
function spelledScale(root: string, scaleId: string): Map<number, string> {
  const scale = scaleById(scaleId);
  const position = notePosition(root);
  if (!scale || position === undefined) throw new Error(`Unknown scale ${root} ${scaleId}`);
  const pc = pitchClass(position);
  const names = spellScale(pc, scale);
  return new Map(
    scale.degrees.map((degree, i) => [mod(pc + degreeSemitones(degree), 12), names[i]])
  );
}

function rootOf(chord: SongChord): number {
  return pitchClass(notePosition(chord.root) ?? 0);
}

/** Where a note may be borrowed from, the song's own scale first and the rarest last */
const SOURCES: Record<Song['keyMode'], readonly string[]> = {
  minor: ['minor', 'harmonic-minor', 'dorian', 'melodic-minor', 'blues'],
  major: ['major', 'mixolydian', 'lydian', 'major-blues'],
};

/** The first scale on the song's root that has the note and every note of the chord */
function sourceOf(
  song: Song,
  scale: SongScale,
  note: number,
  chord: SongChord
): SongScale | undefined {
  const needed = [note, ...chordPitchClasses(chord).keys()];
  const scaleId = SOURCES[song.keyMode].find((id) => {
    if (id === scale.scaleId && song.keyRoot === scale.root) return false;
    const notes = spelledScale(song.keyRoot, id);
    return needed.every((pc) => notes.has(pc));
  });
  return scaleId ? boxBeside(scale, song.keyRoot, scaleId) : undefined;
}

export function outsideNotes(
  song: Song,
  scale: SongScale,
  bars: readonly (readonly TabEvent[])[],
  /** Chords of each bar, in the same order as `bars` */
  chords: readonly (readonly SongChord[])[]
): OutsideNote[] {
  const inScale = spelledScale(scale.root, scale.scaleId);
  const inKey = spelledScale(song.keyRoot, song.keyMode);
  const keyName = `${song.keyRoot} ${song.keyMode === 'minor' ? 'natural minor' : 'major'}`;
  let barStart = 0;
  const played = bars.flatMap((events, bar) => {
    const from = barStart;
    barStart += barLength(events);
    return events
      .filter(({ notes, tied }) => notes.length > 0 && !tied)
      .map((event) => ({ bar, event, at: from + event.start }));
  });
  const found = new Map<string, OutsideNote & { spots: Set<string> }>();

  played.forEach(({ bar, event, at }, index) => {
    const slot = slotAt(chords[bar].length, event.start, bars[bar]);
    const chord = chords[bar][slot];
    const tones = chordPitchClasses(chord);
    const next = played[index + 1]?.event.notes[0];
    const nextPitch = next && next.fret !== null ? getNoteAtFret(next.stringIndex, next.fret) : -1;

    for (const [i, { stringIndex, fret }] of event.notes.entries()) {
      if (fret === null) continue;
      const bend = bendOf(event, i);
      const fretted = getNoteAtFret(stringIndex, fret);
      // A bend is heard as the note it reaches, so that is the note to judge
      const heard = mod(fretted + bend, 12);
      if (inScale.has(heard) && inScale.has(fretted)) continue;

      // In a broken chord the melody's next note is a beat away, on the same string
      const along = played
        .slice(index + 1)
        .filter((later) => later.at <= at + BEAT)
        .flatMap((later) => later.event.notes)
        .find((note) => note.stringIndex === stringIndex && note.fret !== null);
      const alongPitch = along && along.fret !== null ? getNoteAtFret(stringIndex, along.fret) : -1;

      const name = (pc: number) =>
        tones.get(pc)?.note ?? inKey.get(pc) ?? inScale.get(pc) ?? NOTE_NAMES[pc];
      const tone = tones.get(heard);
      let pc = heard;
      let why: string;
      // A note on its way somewhere else comes from no scale
      let passing = false;
      if (inScale.has(heard)) {
        pc = fretted;
        passing = true;
        why = `Only the start of a bend. What you hear is ${name(heard)}, which is in the scale.`;
      } else if (tone) {
        why = `The ${ROLE_NAMES[tone.role]} of ${chordLabel(chord)}, the chord under it.`;
      } else if (inKey.has(heard)) {
        why = `Still in the key. ${keyName} has it, and ${scaleName(scale)} leaves it out. Over ${chordLabel(chord)} it adds colour and moves on.`;
      } else if (event.techniques.includes('/') && nextPitch !== -1) {
        passing = true;
        why = `Only the start of a slide. The hand is on its way to ${name(nextPitch)}.`;
      } else if (nextPitch === mod(heard + 1, 12) || nextPitch === mod(heard - 1, 12)) {
        passing = true;
        why = `A passing note, one fret from ${name(nextPitch)}, which comes next.`;
      } else if (alongPitch === mod(heard + 1, 12) || alongPitch === mod(heard - 1, 12)) {
        passing = true;
        why = `A passing note, one fret from ${name(alongPitch)}, which comes next on the same string.`;
      } else if (heard === mod(rootOf(chord) + 2, 12)) {
        why = `Outside the key, and the 9th of ${chordLabel(chord)}: a whole step over its root, so it sounds open, not wrong.`;
      } else {
        why = `Outside the key, a short clash over ${chordLabel(chord)}.`;
      }
      if (bend > 0 && pc === heard) why += ` You reach it by bending up from ${name(fretted)}.`;

      const source = passing ? undefined : sourceOf(song, scale, pc, chord);
      const id = `${pc}: ${why}`;
      const entry = found.get(id) ?? {
        id,
        note: name(pc),
        pitchClass: pc,
        why,
        source,
        bars: [],
        slot,
        spots: new Set<string>(),
      };
      if (!entry.bars.includes(bar)) entry.bars.push(bar);
      entry.spots.add(spotKey(bar, event.start, stringIndex));
      found.set(id, entry);
    }
  });
  return [...found.values()];
}
