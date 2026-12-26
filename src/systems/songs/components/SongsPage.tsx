import { useMemo, useState } from 'react';
import SegmentedSwitch from '@/shared/components/SegmentedSwitch';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { SONGS } from '../constants/songs';
import { useLeadTab } from '../hooks/useLeadTab';
import type { Song } from '../types';
import { decodeSongPlace, encodeSongPlace } from '../utils/urlState';
import { proseClass } from './pieces';
import SongMap from './SongMap';

/** One song taken apart: its form as a map, and one part at a time explained */
function SongView({
  song,
  partId,
  onPartChange,
}: {
  song: Song;
  partId: string;
  onPartChange: (partId: string) => void;
}) {
  const lead = useLeadTab(song);
  return (
    <>
      <header className="mb-8">
        <p className="text-3xl font-semibold text-gray-900 dark:text-gray-100">{song.title}</p>
        <p className="mt-1 text-gray-600 dark:text-gray-400">
          {song.artist}. {song.keyRoot} {song.keyMode}, {song.tempo} bpm, {song.meter}
        </p>
        <p className={`mt-4 ${proseClass}`}>{song.intro}</p>
      </header>

      <SongMap song={song} lead={lead} partId={partId} onPartChange={onPartChange} />
    </>
  );
}

export default function SongsPage() {
  const [{ song, partId }, setPlace] = useState(() => decodeSongPlace(window.location.search));

  useUrlSync(useMemo(() => encodeSongPlace({ song, partId }), [song, partId]));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:p-8">
      <div className="mb-6 sm:w-fit">
        <SegmentedSwitch
          ariaLabel="Song"
          segments={SONGS.map(({ id, title }) => ({ value: id, label: title }))}
          value={song.id}
          onChange={(id) => {
            const next = SONGS.find((entry) => entry.id === id);
            if (next && next !== song) setPlace({ song: next, partId: next.parts[0].id });
          }}
        />
      </div>
      {/* The key starts a new song with its own tab, block and scale */}
      <SongView
        key={song.id}
        song={song}
        partId={partId}
        onPartChange={(id) => setPlace({ song, partId: id })}
      />
    </div>
  );
}
