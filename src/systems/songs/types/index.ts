import type { ChordShape } from '@/shared/types/chordShape';
import type { ChordQuality } from '@/shared/types/core';

/** One chord as the song plays it, in one place on the neck */
export interface SongChord {
  /** Name in links and in `bars`, e.g. `C-8` for the C at the 8th fret */
  id: string;
  /** Root as written, ASCII, e.g. `Bb` */
  root: string;
  /** `7` is a major triad with a minor seventh */
  quality: ChordQuality | '7';
  numeral: string;
  shape: ChordShape;
  /** What the chord does in the key */
  why: string;
}

/** A scale in one CAGED box, with the reason it fits */
export interface SongScale {
  root: string;
  scaleId: string;
  /** CAGED letter of the box */
  box: string;
  /** The box nearest this fret is the one drawn */
  nearFret: number;
  /** Which chords to play it over, in words */
  over: string;
  why: string;
}

interface SongStudy {
  title: string;
  /** Bars of the part each bar of the study stands for; 1 when left out */
  everyBars?: number;
  /** One string per bar, in the notation `parseBar` reads */
  bars: readonly string[];
  tip: string;
}

export type Meter = '4/4' | '6/8';

export type PartColor = 'gray' | 'sky' | 'yellow' | 'amber' | 'rose';

/** A part of the song that is taught once, however often it comes back */
export interface SongPart {
  id: string;
  name: string;
  /** Its colour on the map */
  color: PartColor;
  summary: string;
  /** Chord ids bar by bar; chords in one bar share it evenly */
  bars: readonly (readonly string[])[];
  /** Why these chords follow each other */
  harmony: string;
  scales: readonly SongScale[];
  study: SongStudy;
  /** First and last bar of the recording whose lead belongs to this part */
  leadBars: readonly [number, number];
}

/** A chord's place in a part: which bar, and which of the bar's chords */
export interface Spot {
  /** Index into the part's `bars` */
  bar: number;
  slot: number;
  /** The tab bar that was tapped; left out, every time round the part's bars counts */
  tabBar?: number;
}

/** One stretch of the recording, in playing order */
interface FormBlock {
  label: string;
  bars: number;
  /** The parts that explain it, in playing order */
  partIds: readonly string[];
}

export interface Song {
  /** Name of its files, e.g. `songs/<id>.lead.json` */
  id: string;
  title: string;
  artist: string;
  keyRoot: string;
  keyMode: ChordQuality;
  /** Beats a minute; a beat is a quarter note, or three eighths in 6/8 */
  tempo: number;
  meter: Meter;
  intro: string;
  chords: readonly SongChord[];
  parts: readonly SongPart[];
  form: readonly FormBlock[];
}
