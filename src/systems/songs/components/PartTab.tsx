import { useMemo, type ReactNode } from 'react';
import type { Song, SongScale, Spot } from '../types';
import { outsideNotes, type OutsideNote } from '../utils/outside';
import type { PartTab as PartTabData } from '../utils/partTab';
import { chordLabel, scaleName } from '../utils/song';
import { findTriads, type PickedTriad } from '../utils/triads';
import TabDisplay from './TabDisplay';

const headingClass = 'text-sm font-semibold text-gray-900 dark:text-gray-100';

const ROW_COLORS = {
  amber: {
    row: 'bg-amber-100 dark:bg-amber-950',
    pill: 'ring-amber-600 dark:ring-amber-400',
    on: 'bg-amber-500 text-gray-950 dark:bg-amber-400',
    off: 'bg-amber-100 text-gray-900 dark:bg-amber-950 dark:text-gray-100',
  },
  green: {
    row: 'bg-emerald-100 dark:bg-emerald-950',
    pill: 'ring-emerald-700 dark:ring-emerald-400',
    on: 'bg-emerald-400 text-gray-950',
    off: 'bg-emerald-100 text-gray-900 dark:bg-emerald-900 dark:text-gray-100',
  },
} as const;

/** One thing found in the tab, as a button that shows it on the neck */
function FoundRow({
  color,
  name,
  bars,
  pressed,
  onClick,
  children,
}: {
  color: keyof typeof ROW_COLORS;
  name: string;
  /** Numbers of the bars it is in */
  bars: readonly number[];
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  const colors = ROW_COLORS[color];
  return (
    <li>
      <button
        type="button"
        aria-pressed={pressed}
        onClick={onClick}
        className={`flex w-full cursor-pointer items-start gap-3 rounded-lg p-2 text-left text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
          pressed ? colors.row : 'hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
      >
        <span
          className={`w-11 shrink-0 rounded-full py-0.5 text-center font-semibold ring-1 ${colors.pill} ${pressed ? colors.on : colors.off}`}
        >
          {name}
        </span>
        <span className="pt-0.5 text-gray-700 dark:text-gray-300">
          {children}{' '}
          <span className="text-gray-600 dark:text-gray-400">
            Bar{bars.length > 1 ? 's' : ''} {bars.join(', ')}
          </span>
        </span>
      </button>
    </li>
  );
}

/** The part's tab, with its triads and every note that leaves the scale marked and explained */
export default function PartTab({
  song,
  tab,
  scale,
  active,
  activeTriad,
  spot,
  onPick,
}: {
  song: Song;
  tab: PartTabData;
  /** The scale the notes are held against */
  scale: SongScale;
  active?: OutsideNote;
  activeTriad?: PickedTriad;
  spot: Spot;
  /** A place was tapped: its chord, and the outside note or triad there, if any */
  onPick: (spot: Spot, found?: { note?: OutsideNote; triad?: PickedTriad }) => void;
}) {
  const { title, tip, firstBar, bars, partBars, chords } = tab;
  const outside = useMemo(
    () => outsideNotes(song, scale, bars, chords),
    [song, scale, bars, chords]
  );
  const triads = useMemo(() => findTriads(bars, chords), [bars, chords]);
  const names = useMemo(() => chords.map((bar) => bar.map(chordLabel)), [chords]);
  const pick = (tabBar: number, slot: number, note?: OutsideNote) =>
    // A second tap on the same note closes its explanation
    onPick(
      { bar: partBars[tabBar], slot, tabBar },
      { note: note?.id === active?.id ? undefined : note }
    );
  const pickTriad = (picked: PickedTriad) => {
    const { bar, slot } = picked.run;
    const again = picked.run === activeTriad?.run;
    onPick({ bar: partBars[bar], slot, tabBar: bar }, { triad: again ? undefined : picked });
  };

  return (
    <section aria-label={title} className="min-w-0 space-y-5">
      <h3 className={headingClass}>{title}</h3>
      <TabDisplay
        meter={song.meter}
        bars={bars}
        chords={names}
        firstBar={firstBar}
        outside={outside}
        activeId={active?.id}
        triads={triads}
        activeTriadId={activeTriad?.triad.id}
        onPickTriad={pickTriad}
        onPick={pick}
        selectedSlot={(bar) => {
          const here = spot.tabBar === undefined ? partBars[bar] === spot.bar : bar === spot.tabBar;
          return here ? spot.slot : undefined;
        }}
      />
      {tip && (
        <p className="max-w-prose text-[15px] leading-relaxed text-gray-700 dark:text-gray-300">
          {tip}
        </p>
      )}
      {triads.length > 0 && (
        <div>
          <h4 className={headingClass}>Triads in the tab</h4>
          <ul className="mt-2 space-y-1">
            {triads.map((triad) => (
              <FoundRow
                key={triad.id}
                color="green"
                name={triad.label}
                bars={[...new Set(triad.runs.map(({ spans }) => firstBar + spans[0].bar))]}
                pressed={triad.id === activeTriad?.triad.id}
                onClick={() =>
                  pickTriad(
                    triad.id === activeTriad?.triad.id ? activeTriad : { triad, run: triad.runs[0] }
                  )
                }
              >
                {triad.stacked ? 'Played together.' : 'Note by note.'} {triad.why}
              </FoundRow>
            ))}
          </ul>
        </div>
      )}
      <div>
        <h4 className={headingClass}>
          {outside.length > 0
            ? `Notes outside ${scaleName(scale)}`
            : `Every note is in ${scaleName(scale)}`}
        </h4>
        {outside.length > 0 && (
          <ul className="mt-2 space-y-1">
            {outside.map((note) => (
              <FoundRow
                key={note.id}
                color="amber"
                name={note.note}
                bars={note.bars.map((bar) => firstBar + bar)}
                pressed={note.id === active?.id}
                onClick={() => pick(note.bars[0], note.slot, note)}
              >
                {note.why}
                {note.source && (
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {' '}
                    From {scaleName(note.source)}.
                  </span>
                )}
              </FoundRow>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
