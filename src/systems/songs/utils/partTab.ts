import type { LeadTab } from '../hooks/useLeadTab';
import type { Song, SongChord, SongPart } from '../types';
import { outsideNotes } from './outside';
import { chordById, chordPitchClasses, scalePitchClasses } from './song';
import { parseBar, slotAt, type TabEvent } from './tab';

export interface PartTab {
  title: string;
  tip?: string;
  /** Number of the first bar, counted from the start of the song */
  firstBar: number;
  bars: readonly (readonly TabEvent[])[];
  /** Index of the part's bar under each bar of tab */
  partBars: readonly number[];
  /** The chords of each bar of tab */
  chords: readonly (readonly SongChord[])[];
}

/** The tab to show for a part: the lead, or the study without it */
export function tabOf(song: Song, part: SongPart, lead: LeadTab): PartTab {
  const chordsOf = (partBars: readonly number[]) =>
    partBars.map((bar) => part.bars[bar].map((id) => chordById(song, id)));
  const [first, last] = part.leadBars;
  const numbers = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  if (lead && numbers.every((number) => lead.has(number))) {
    // A solo can go round the part's bars more than once
    const partBars = numbers.map((_, i) => i % part.bars.length);
    return {
      title: `Tab, bars ${first} to ${last}`,
      firstBar: first,
      bars: numbers.map((number) => lead.get(number)!),
      partBars,
      chords: chordsOf(partBars),
    };
  }
  const every = part.study.everyBars ?? 1;
  const partBars = part.study.bars.map((_, i) => i * every);
  return {
    title: `Study: ${part.study.title}`,
    tip: part.study.tip,
    firstBar: 1,
    bars: part.study.bars.map((bar) => parseBar(bar, song.meter)),
    partBars,
    chords: chordsOf(partBars),
  };
}

/** Index of the item with the lowest score, compared number by number; the first one wins a tie */
function lowest<T>(items: readonly T[], score: (item: T, index: number) => number[]): number {
  const scores = items.map(score);
  return scores.reduce((best, current, index) => {
    const at = current.findIndex((value, i) => value !== scores[best][i]);
    return at !== -1 && current[at] < scores[best][at] ? index : best;
  }, 0);
}

/**
 * Which of the part's scales fits the tab best, as indices: `main` leaves out the
 * fewest notes of the whole tab, `over` the fewest of those played over one chord.
 * When that is a tie, the scale with more of the chord's own notes wins, then `main`.
 */
export function bestScales(
  song: Song,
  part: SongPart,
  { bars, chords }: Pick<PartTab, 'bars' | 'chords'>
): { main: number; over: (chord: SongChord) => number } {
  // The chord under every note each scale leaves out
  const left = part.scales.map((scale) =>
    outsideNotes(song, scale, bars, chords).flatMap(({ spots }) =>
      [...spots].map((spot) => {
        const [bar, start] = spot.split('-').map(Number);
        return chords[bar][slotAt(chords[bar].length, start, bars[bar])];
      })
    )
  );
  const main = lowest(part.scales, (_, i) => [left[i].length]);
  return {
    main,
    over: (chord) =>
      lowest(part.scales, (scale, i) => {
        const notes = scalePitchClasses(scale);
        return [
          left[i].filter((under) => under === chord).length,
          [...chordPitchClasses(chord).keys()].filter((tone) => !notes.has(tone)).length,
          i === main ? 0 : 1,
        ];
      }),
  };
}
