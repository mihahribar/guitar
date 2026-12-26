import { pathForPage } from '@/app/navigation/pages';
import { MUSIC_COLORS } from '../constants/colors';
import type { FretCount } from '@/shared/constants/fretboard';
import type { StringIndex } from '@/shared/types/core';
import { fretKey, fretSpan, nearest } from '@/shared/utils/fretPositions';
import { mod, notePosition, pitchClass, spellNote } from '@/shared/utils/keys';
import { getNoteAtFret } from '@/shared/utils/musicTheory';
import { buildNeckDots, type NeckDot, type PatternNote } from '@/shared/utils/neckDots';
import {
  buildPositions,
  degreeSemitones,
  displayDegree,
  scaleById,
  scaleInSentence,
} from '@/shared/utils/scales';
import type { Song, SongChord, SongScale } from '../types';

/** A chord's tones: semitones and fifths above the root, and the role shown on the neck */
const CHORD_TONES: Record<
  SongChord['quality'],
  readonly { semitones: number; fifths: number; role: string }[]
> = {
  major: [
    { semitones: 0, fifths: 0, role: 'R' },
    { semitones: 4, fifths: 4, role: '3' },
    { semitones: 7, fifths: 1, role: '5' },
  ],
  '7': [
    { semitones: 0, fifths: 0, role: 'R' },
    { semitones: 4, fifths: 4, role: '3' },
    { semitones: 7, fifths: 1, role: '5' },
    { semitones: 10, fifths: -2, role: '♭7' },
  ],
  minor: [
    { semitones: 0, fifths: 0, role: 'R' },
    { semitones: 3, fifths: -3, role: '♭3' },
    { semitones: 7, fifths: 1, role: '5' },
  ],
};

/** Line-of-fifths position of a note written in a song; a bad name is a content bug */
function positionOf(name: string): number {
  const position = notePosition(name);
  if (position === undefined) throw new Error(`"${name}" is not a note`);
  return position;
}

const SUFFIXES: Record<SongChord['quality'], string> = { major: '', minor: 'm', '7': '7' };

export function chordLabel(chord: SongChord): string {
  return spellNote(positionOf(chord.root)) + SUFFIXES[chord.quality];
}

/** The chord's notes in order, e.g. `D F A` */
export function chordTones(chord: SongChord): string[] {
  return CHORD_TONES[chord.quality].map(({ fifths }) => spellNote(positionOf(chord.root) + fifths));
}

/** Pitch class of each tone and what it is in the chord */
export function chordPitchClasses(chord: SongChord): Map<number, { role: string; note: string }> {
  const root = positionOf(chord.root);
  return new Map(
    CHORD_TONES[chord.quality].map(({ semitones, fifths, role }) => [
      mod(pitchClass(root) + semitones, 12),
      { role, note: spellNote(root + fifths) },
    ])
  );
}

export function chordById(song: Song, id: string): SongChord {
  const chord = song.chords.find((entry) => entry.id === id);
  if (!chord) throw new Error(`${song.title} has no chord "${id}"`);
  return chord;
}

function scaleDefOf(scale: SongScale) {
  const def = scaleById(scale.scaleId);
  if (!def) throw new Error(`Unknown scale "${scale.scaleId}"`);
  return def;
}

export function scaleName(scale: SongScale): string {
  return `${spellNote(positionOf(scale.root))} ${scaleInSentence(scaleDefOf(scale))}`;
}

/** The box of the scale nearest the fret the song asks for */
export function scaleBox(scale: SongScale, fretCount?: FretCount) {
  const root = pitchClass(positionOf(scale.root));
  const boxes = buildPositions(root, scaleDefOf(scale), 'caged', fretCount).filter(
    ({ id }) => id === scale.box
  );
  const box = nearest(boxes, ({ startFret }) => startFret, scale.nearFret);
  if (!box) throw new Error(`${scaleName(scale)} has no ${scale.box} box`);
  return box;
}

/** The same stretch of the neck in another scale: its box that starts nearest this one */
export function boxBeside(scale: SongScale, root: string, scaleId: string): SongScale {
  const { startFret } = scaleBox(scale);
  const options = ['C', 'A', 'G', 'E', 'D'].map((box) => ({
    ...scale,
    root,
    scaleId,
    box,
    nearFret: startFret,
  }));
  return nearest(options, (option) => scaleBox(option).startFret, startFret)!;
}

/**
 * The neck for a scale box. Without a chord the scale is the pattern, labelled
 * by degree. With one, its tones inside the box's frets are the pattern and the
 * rest of the scale is the violet layer, so the targets stand out.
 */
export function songNeck(
  scale: SongScale,
  chord: SongChord | undefined,
  fretCount?: FretCount,
  outside?: { note: string; pitchClass: number }
): { neck: Map<string, NeckDot>; range: [number, number] } {
  const { degrees } = scaleDefOf(scale);
  const { notes } = scaleBox(scale, fretCount);
  const range = fretSpan(notes.map(({ fret }) => fret)) ?? [0, 0];
  const pattern = new Map<string, PatternNote>();

  // Every place in the box to reach the outside note being explained, over what was there
  const markOutside = () => {
    if (!outside) return;
    for (let stringIndex = 0; stringIndex < 6; stringIndex++) {
      for (let fret = range[0]; fret <= range[1]; fret++) {
        if (getNoteAtFret(stringIndex, fret) !== outside.pitchClass) continue;
        pattern.set(fretKey(stringIndex, fret), {
          colors: [MUSIC_COLORS.outside],
          label: outside.note,
          description: 'the note being explained',
        });
      }
    }
  };

  if (!chord) {
    for (const { stringIndex, fret, degree } of notes) {
      pattern.set(fretKey(stringIndex, fret), {
        colors: [degree === 0 ? MUSIC_COLORS.root : MUSIC_COLORS.scale],
        label: degree === 0 ? 'R' : displayDegree(degrees[degree]),
        key: degree === 0 ? 'R' : undefined,
      });
    }
    markOutside();
    return { neck: buildNeckDots({ pattern }), range };
  }

  const tones = chordPitchClasses(chord);
  for (let stringIndex = 0 as StringIndex; stringIndex < 6; stringIndex++) {
    for (let fret = range[0]; fret <= range[1]; fret++) {
      const tone = tones.get(getNoteAtFret(stringIndex, fret));
      if (!tone) continue;
      pattern.set(fretKey(stringIndex, fret), {
        colors: [tone.role === 'R' ? MUSIC_COLORS.root : MUSIC_COLORS.chord],
        label: tone.role,
        key: tone.role === 'R' ? 'R' : undefined,
        description: `${tone.note} of ${chordLabel(chord)}`,
      });
    }
  }
  markOutside();
  const scaleKeys = new Set(notes.map(({ stringIndex, fret }) => fretKey(stringIndex, fret)));
  return { neck: buildNeckDots({ pattern, scale: scaleKeys }), range };
}

/** The Scales page showing this box; the params are that page's public link format */
export function scaleHref(scale: SongScale): string {
  const params = new URLSearchParams({
    key: scale.root,
    scale: scale.scaleId,
    sys: 'caged',
    pos: scale.box,
    at: String(scaleBox(scale).startFret),
  });
  return `${pathForPage('scales')}?${params}`;
}

/** The Chords page showing this shape, low E first as its links write it */
export function chordHref(chord: SongChord): string {
  const frets = [...chord.shape].reverse().map((fret) => (fret === null ? 'x' : String(fret)));
  const params = new URLSearchParams({
    frets: frets.join(frets.some((fret) => fret.length > 1) ? '-' : ''),
  });
  return `${pathForPage('chords')}?${params}`;
}

export function scalePitchClasses(scale: SongScale): Set<number> {
  const root = pitchClass(positionOf(scale.root));
  return new Set(
    scaleDefOf(scale).degrees.map((degree) => mod(root + degreeSemitones(degree), 12))
  );
}
