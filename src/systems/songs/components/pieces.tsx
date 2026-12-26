/** The building blocks of a part on the song map */

import { useMemo, useState } from 'react';
import ChordBox from '@/shared/components/ChordBox';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import SegmentedSwitch from '@/shared/components/SegmentedSwitch';
import ToolbarToggle from '@/shared/components/ToolbarToggle';
import { useFretCount } from '@/shared/hooks/fretCount';
import { fittingWindowStart } from '@/shared/utils/chordBox';
import { shapePosition } from '@/shared/utils/chordShapes';
import type { LeadTab } from '../hooks/useLeadTab';
import type { Song, SongChord, SongPart, SongScale, Spot } from '../types';
import type { OutsideNote } from '../utils/outside';
import {
  chordById,
  chordHref,
  chordLabel,
  chordTones,
  scaleHref,
  scaleName,
  songNeck,
} from '../utils/song';
import { triadHref, triadNeck, type PickedTriad } from '../utils/triads';
import { bestScales, tabOf } from '../utils/partTab';
import PartTab from './PartTab';

export const proseClass =
  'max-w-prose text-[15px] leading-relaxed text-gray-700 dark:text-gray-300';
export const headingClass = 'text-sm font-semibold text-gray-900 dark:text-gray-100';
const linkClass =
  'text-sm text-blue-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded dark:text-blue-300';

/** Where the hand sits, e.g. `fret 5` */
function position(chord: SongChord): string {
  const fret = shapePosition(chord.shape);
  return fret === 0 ? 'open' : `fret ${fret}`;
}

/** A chord's drawing with its name, numeral and notes */
export function ChordTile({ chord }: { chord: SongChord }) {
  const name = chordLabel(chord);
  return (
    <div className="w-32 rounded-lg p-2 ring-1 ring-gray-900/10 dark:ring-white/10">
      <p className="flex items-baseline justify-between px-1">
        <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">{name}</span>
        <span className="font-serif text-sm text-gray-500 dark:text-gray-400">{chord.numeral}</span>
      </p>
      <ChordBox
        shape={chord.shape}
        windowStart={fittingWindowStart(chord.shape)}
        label={`${name} chord`}
      />
      <p className="px-1 text-xs text-gray-600 dark:text-gray-400">
        {chordTones(chord).join(' ')}, {position(chord)}
      </p>
    </div>
  );
}

/** What one chord does, with a link to its page */
export function ChordReason({ chord }: { chord: SongChord }) {
  return (
    <div>
      <p className={proseClass}>
        <strong className="font-semibold text-gray-900 dark:text-gray-100">
          {chordLabel(chord)} ({chordTones(chord).join(' ')}).
        </strong>{' '}
        {chord.why}
      </p>
      <a href={chordHref(chord)} className={linkClass}>
        Open in Chords
      </a>
    </div>
  );
}

/** Switch between the part's scales; a part with one scale shows only its name */
function ScaleSwitch({
  part,
  value,
  onChange,
}: {
  part: SongPart;
  value: number;
  onChange: (index: number) => void;
}) {
  if (part.scales.length === 1) {
    return <h3 className={headingClass}>{scaleName(part.scales[0])}</h3>;
  }
  return (
    <div className="sm:w-fit">
      <SegmentedSwitch
        ariaLabel={`Scale for ${part.name}`}
        segments={part.scales.map((scale, index) => ({ value: index, label: scaleName(scale) }))}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

function ScaleReason({ scale }: { scale: SongScale }) {
  return (
    <div>
      <p className={proseClass}>
        <strong className="font-semibold text-gray-900 dark:text-gray-100">
          {scaleName(scale)}, best over {scale.over}.
        </strong>{' '}
        {scale.why}
      </p>
      <a href={scaleHref(scale)} className={linkClass}>
        Open in Scales
      </a>
    </div>
  );
}

/** The scale's box alone, with a chord's tones picked out when one is selected */
function ScaleBox({
  scale,
  chord,
  outside,
  marked = outside,
}: {
  scale: SongScale;
  chord?: SongChord;
  /** A note outside the scale to show in the box and explain under it */
  outside?: OutsideNote;
  /** The note to show, when it needs no explaining here */
  marked?: OutsideNote;
}) {
  const { fretCount } = useFretCount();
  const { neck, range } = useMemo(
    () => songNeck(scale, chord, fretCount, marked),
    [scale, chord, fretCount, marked]
  );
  return (
    <div>
      <FretboardDisplay
        neck={neck}
        showNoteNames={false}
        fretRange={range}
        ariaLabel={`${scaleName(scale)}${chord ? ` with the notes of ${chordLabel(chord)}` : ''}`}
      />
      <div aria-live="polite">
        {outside && (
          <p className="mt-3 rounded-lg bg-amber-100 p-3 text-sm text-gray-900 dark:bg-amber-950 dark:text-gray-100">
            <strong className="font-semibold">{outside.note}.</strong> {outside.why}
          </p>
        )}
      </div>
    </div>
  );
}

/** The scale an outside note comes from, over the same frets, with that note marked */
function SourceScale({ outside }: { outside?: OutsideNote }) {
  if (!outside?.source) return null;
  return (
    <section aria-label={`Where ${outside.note} comes from`} className="space-y-2">
      <h3 className={headingClass}>
        {outside.note} comes from {scaleName(outside.source)}
      </h3>
      <ScaleBox scale={outside.source} marked={outside} />
      <a href={scaleHref(outside.source)} className={linkClass}>
        Open in Scales
      </a>
    </section>
  );
}

/** A triad from the tab, on the strings and frets where it is played */
function TriadBox({ picked }: { picked: PickedTriad }) {
  const { triad } = picked;
  const { neck, range } = useMemo(() => triadNeck(picked), [picked]);
  return (
    <section aria-label={`The ${triad.label} triad`} className="space-y-2">
      {/* The dock has its own title on a phone */}
      <h3 className={`${headingClass} max-lg:hidden`}>{triad.label} triad, where it is played</h3>
      <FretboardDisplay
        neck={neck}
        showNoteNames={false}
        fretRange={range}
        ariaLabel={`${triad.label} triad as played in the tab`}
      />
      <p className="rounded-lg bg-emerald-100 p-3 text-sm text-gray-900 dark:bg-emerald-950 dark:text-gray-100">
        {triad.why}
      </p>
      <a href={triadHref(picked)} className={linkClass}>
        Open in Triads
      </a>
    </section>
  );
}

/**
 * Tab on the left and the scale to play over it on the right, in view while the
 * tab scrolls. On a phone the neck is docked at the bottom of the screen instead.
 * The scale that fits the notes best follows the picked chord until the player picks one.
 */
export function TabAndScale({
  song,
  part,
  lead,
  spot,
  onSpotChange,
}: {
  song: Song;
  part: SongPart;
  lead: LeadTab;
  spot: Spot;
  onSpotChange: (spot: Spot) => void;
}) {
  /** The scale the player picked; none while the scale follows the chord */
  const [pinned, setPinned] = useState<number>();
  const [outside, setOutside] = useState<OutsideNote>();
  const [triad, setTriad] = useState<PickedTriad>();
  const chord = chordById(song, part.bars[spot.bar][spot.slot]);
  /** Phones only: the docked neck is folded down to its title */
  const [folded, setFolded] = useState(false);
  const tab = useMemo(() => tabOf(song, part, lead), [song, part, lead]);
  const best = useMemo(() => bestScales(song, part, tab), [song, part, tab]);
  // Notes are held against one scale for the whole part, or a C sharp would stop
  // being worth explaining the moment the box moved to harmonic minor
  const mainIndex = pinned ?? best.main;
  const shownIndex = pinned ?? (outside ? mainIndex : best.over(chord));
  const scale = part.scales[shownIndex];

  // A new chord from the chart closes the explanation of a note under the old one
  const [lastSpot, setLastSpot] = useState(spot);
  if (spot !== lastSpot) {
    setLastSpot(spot);
    if (spot.tabBar === undefined) {
      setOutside(undefined);
      setTriad(undefined);
    }
  }

  // Nothing to show yet; the study must not flash up before the lead
  if (lead === undefined) return <div className="min-h-64" />;

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
      <PartTab
        song={song}
        tab={tab}
        scale={part.scales[mainIndex]}
        active={outside}
        activeTriad={triad}
        spot={spot}
        onPick={(next, found) => {
          onSpotChange(next);
          setOutside(found?.note);
          setTriad(found?.triad);
        }}
      />
      {/* On a phone this wrapper dissolves, so the dock can stick for as long as the tab is in view */}
      <div className="contents lg:sticky lg:top-4 lg:block lg:space-y-4 lg:self-start">
        <div className="space-y-4 max-lg:order-2">
          <ScaleSwitch
            part={part}
            value={shownIndex}
            onChange={(index) => {
              setPinned(index);
              setOutside(undefined);
            }}
          />
          {part.scales.length > 1 && (
            <ToolbarToggle
              label="Follow the chord"
              ariaLabel="Follow the chord with the scale"
              color="ink"
              checked={pinned === undefined}
              onToggle={() => {
                setPinned(pinned === undefined ? shownIndex : undefined);
                setOutside(undefined);
              }}
            />
          )}
        </div>
        <div className="neck-dock max-lg:order-1">
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <p className={headingClass}>
              {triad
                ? `${triad.triad.label} triad, where it is played`
                : `${scaleName(scale)} over ${chordLabel(chord)}`}
            </p>
            <button
              type="button"
              aria-expanded={!folded}
              onClick={() => setFolded(!folded)}
              className="-mr-2 h-11 shrink-0 cursor-pointer rounded px-2 text-sm text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300"
            >
              {folded ? 'Show neck' : 'Hide neck'}
            </button>
          </div>
          <div className={`space-y-4 ${folded ? 'max-lg:hidden' : ''}`}>
            {/* A phone has room for one neck, so a triad takes the scale's place */}
            <div className={triad ? 'max-lg:hidden' : ''}>
              <ScaleBox scale={scale} chord={chord} outside={outside} />
            </div>
            {triad && <TriadBox picked={triad} />}
          </div>
        </div>
        <div className="space-y-4 max-lg:order-3">
          <SourceScale outside={outside} />
          <ScaleReason scale={scale} />
        </div>
      </div>
    </div>
  );
}

/**
 * The part's bars as a chord chart, four to a row. Each chord is a button
 * that shows it beside the chart and on the scale.
 */
export function ChordChart({
  song,
  part,
  spot,
  onSelect,
}: {
  song: Song;
  part: SongPart;
  spot: Spot;
  onSelect: (spot: Spot) => void;
}) {
  const selectedId = part.bars[spot.bar][spot.slot];
  return (
    <ol
      aria-label={`Chords of ${part.name}, bar by bar`}
      className="grid grid-cols-4 border-l border-t border-gray-300 dark:border-gray-600"
    >
      {part.bars.map((bar, index) => (
        <li
          key={index}
          className="flex h-12 border-b border-r border-gray-300 dark:border-gray-600"
        >
          {bar.map((id, slot) => {
            const chord = chordById(song, id);
            const selected = index === spot.bar && slot === spot.slot;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                aria-label={`Bar ${index + 1}, ${chordLabel(chord)}`}
                onClick={() => onSelect({ bar: index, slot })}
                className={`flex-1 cursor-pointer text-base font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${
                  selected
                    ? 'bg-blue-600 text-white dark:bg-blue-500'
                    : // The same chord elsewhere in the part
                      id === selectedId
                      ? 'bg-blue-100 text-gray-900 dark:bg-blue-950 dark:text-gray-100'
                      : 'text-gray-900 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {chordLabel(chord)}
              </button>
            );
          })}
        </li>
      ))}
    </ol>
  );
}
