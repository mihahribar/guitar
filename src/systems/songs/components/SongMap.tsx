import { useState } from 'react';
import type { LeadTab } from '../hooks/useLeadTab';
import type { PartColor, Song, SongPart, Spot } from '../types';
import { chordById } from '../utils/song';
import {
  ChordChart,
  ChordReason,
  ChordTile,
  headingClass,
  proseClass,
  TabAndScale,
} from './pieces';

/** Fill of a block on the map, light enough for dark text in both themes */
const FILLS: Record<PartColor, string> = {
  gray: 'bg-gray-300',
  sky: 'bg-sky-300',
  yellow: 'bg-amber-200',
  amber: 'bg-amber-400',
  rose: 'bg-rose-300',
};

function PartBench({ song, part, lead }: { song: Song; part: SongPart; lead: LeadTab }) {
  const [spot, setSpot] = useState<Spot>({ bar: 0, slot: 0, tabBar: 0 });
  const chord = chordById(song, part.bars[spot.bar][spot.slot]);

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{part.name}</h2>
        <p className="mt-1 text-gray-600 dark:text-gray-400">{part.summary}</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <ChordChart song={song} part={part} spot={spot} onSelect={setSpot} />
          <p className={proseClass}>{part.harmony}</p>
        </div>
        <div className="flex items-start gap-5">
          <div className="shrink-0">
            <ChordTile chord={chord} />
          </div>
          <ChordReason chord={chord} />
        </div>
      </div>

      <TabAndScale song={song} part={part} lead={lead} spot={spot} onSpotChange={setSpot} />
    </div>
  );
}

/**
 * The whole recording as a map, longer blocks drawn wider.
 * Picking a block opens its part under the map, so little scrolling is needed.
 */
export default function SongMap({
  song,
  lead,
  partId,
  onPartChange,
}: {
  song: Song;
  lead: LeadTab;
  partId: string;
  onPartChange: (partId: string) => void;
}) {
  const [block, setBlock] = useState(() => {
    const first = song.form.findIndex(({ partIds }) => partIds.includes(partId));
    return Math.max(0, first);
  });
  const partOf = (id: string) => song.parts.find((entry) => entry.id === id) ?? song.parts[0];
  const part = partOf(partId);
  const { partIds } = song.form[block];
  const starts = song.form.map((_, index) =>
    song.form.slice(0, index).reduce((bar, entry) => bar + entry.bars, 1)
  );

  return (
    <div className="space-y-8">
      <section aria-label="Map of the song">
        <h2 className={headingClass}>The whole song, bar by bar</h2>
        <ol className="mt-3 grid grid-cols-3 gap-1 sm:grid-cols-6 lg:flex">
          {song.form.map((entry, index) => (
            <li key={index} className="min-w-0" style={{ flex: `${entry.bars} 1 2.5rem` }}>
              <button
                type="button"
                aria-pressed={index === block}
                aria-label={`${entry.label}, ${entry.bars} bars from bar ${starts[index]}`}
                title={`${entry.label}, ${entry.bars} bars`}
                onClick={() => {
                  setBlock(index);
                  onPartChange(entry.partIds[0]);
                }}
                className={`h-14 w-full cursor-pointer overflow-hidden rounded px-1 text-left text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${FILLS[partOf(entry.partIds[0]).color]} ${
                  index === block
                    ? 'ring-3 ring-gray-900 dark:ring-white'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                <span className="block truncate text-xs font-semibold">{entry.label}</span>
                <span className="block text-xs tabular-nums">{entry.bars}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {partIds.length > 1 && (
        <div role="group" aria-label="Part of the block" className="flex flex-wrap gap-2">
          {partIds.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === part.id}
              onClick={() => onPartChange(id)}
              className={`cursor-pointer rounded-md px-3 py-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                id === part.id
                  ? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
              }`}
            >
              {partOf(id).name}
            </button>
          ))}
        </div>
      )}

      <PartBench key={part.id} song={song} part={part} lead={lead} />
    </div>
  );
}
