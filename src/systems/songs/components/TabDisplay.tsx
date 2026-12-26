import type { MouseEvent } from 'react';
import type { StringIndex } from '@/shared/types/core';
import type { Meter } from '../types';
import { spotKey, type OutsideNote } from '../utils/outside';
import type { FoundTriad, PickedTriad } from '../utils/triads';
import { barLength, BEAT, meterLength, describeBar, slotAt, type TabEvent } from '../utils/tab';

// Geometry in SVG user units
const LINE_GAP = 14;
const TOP = 44;
const BOTTOM = TOP + 5 * LINE_GAP;
const STEM_TOP = BOTTOM + 10;
const STEM_BOTTOM = BOTTOM + 28;
const TRIPLET_Y = STEM_BOTTOM + 12;
/** The bracket under the notes of a triad, with its name below */
const TRIAD_Y = STEM_BOTTOM + 20;
const HEIGHT = TRIAD_Y + 16;
const PAD_LEFT = 20;
const PAD_RIGHT = 8;
/** Width of a tick: a bar with sixteenths in it needs more room per beat */
const STEP_PLAIN = 5;
const STEP_DENSE = 6.7;
const REST_BAR_WIDTH = 96;

const inkText = 'fill-gray-900 dark:fill-gray-100';
const softText = 'fill-gray-600 dark:fill-gray-400';

const stringY = (stringIndex: number) => TOP + stringIndex * LINE_GAP;

/** Beams or flags under the stem, by written length */
const BEAMS: Record<number, number> = { 8: 1, 16: 2, 32: 3 };

const beamCount = (event: TabEvent | undefined) =>
  !event || event.notes.length === 0 ? 0 : (BEAMS[event.value] ?? 0);

/** Least room for one note, so that 32nds do not touch */
const MIN_ADVANCE = 20;
const TIED_ADVANCE = 27;

interface MarkProps {
  meter: Meter;
  outside: readonly OutsideNote[];
  /** The explanation being read: its notes are filled in */
  activeId?: string;
  triads: readonly FoundTriad[];
  /** The triad being looked at: every time it is played is filled in */
  activeTriadId?: string;
  onPickTriad: (picked: PickedTriad) => void;
  /** A tap on a bar, on the chord at that place, and on an outside note if one was hit */
  onPick: (bar: number, slot: number, note?: OutsideNote) => void;
}

function Bar({
  meter,
  events,
  index,
  number,
  chords,
  outside,
  activeId,
  triads,
  activeTriadId,
  onPickTriad,
  onPick,
  selectedSlot,
  after,
}: MarkProps & {
  events: readonly TabEvent[];
  /** First event of the next bar, where a slide over the bar line goes */
  after?: TabEvent;
  index: number;
  number: number;
  chords: readonly string[];
  /** The chord of this bar that is picked, if any */
  selectedSlot?: number;
}) {
  const silent = events.every(({ notes }) => notes.length === 0);
  const step = events.some(({ value }) => value >= 16) ? STEP_DENSE : STEP_PLAIN;
  const length = barLength(events);
  // Where each note stands; very short ones get more room than their length asks
  // for, and a held note needs room for its brackets on both sides
  const advances = events.map((event, i) =>
    Math.max(event.tied || events[i + 1]?.tied ? TIED_ADVANCE : MIN_ADVANCE, event.length * step)
  );
  const noteX = advances.map((_, i) => advances.slice(0, i).reduce((sum, a) => sum + a, PAD_LEFT));
  const x = (tick: number) => {
    const i = events.filter(({ start }) => start <= tick).length - 1;
    return noteX[i] + ((tick - events[i].start) / events[i].length) * advances[i];
  };
  const width = silent
    ? REST_BAR_WIDTH
    : advances.reduce((sum, advance) => sum + advance, PAD_LEFT + PAD_RIGHT);
  // Beams join the notes of one beat, which is three eighths long in 6/8
  const beat = meter === '6/8' ? 1.5 * BEAT : BEAT;
  const beatOf = ({ start }: TabEvent) => Math.floor(start / beat);
  // Where each chord's share of the bar begins on screen, a little before its first note
  const slotX = (slot: number) => {
    if (slot === 0) return 0;
    if (slot === chords.length) return width;
    const start = (slot * length) / chords.length;
    return silent ? (start / length) * width : x(start) - 11;
  };
  const pickAt = ({ clientX, currentTarget }: MouseEvent<SVGSVGElement>) => {
    const { left, width: shown } = currentTarget.getBoundingClientRect();
    const at = ((clientX - left) / shown) * width;
    let slot = chords.length - 1;
    while (slot > 0 && at < slotX(slot)) slot--;
    onPick(index, slot);
  };
  const outsideAt = (start: number, stringIndex: StringIndex) =>
    outside.find(({ spots }) => spots.has(spotKey(index, start, stringIndex)));
  // The stretches of this bar that spell a triad, which may run on from or into a neighbour
  const brackets = triads.flatMap((triad) =>
    triad.runs.flatMap((run) =>
      run.spans.flatMap((span, i) =>
        span.bar === index
          ? [{ ...span, triad, run, opens: i === 0, closes: i === run.spans.length - 1 }]
          : []
      )
    )
  );
  const triadNames = brackets.map(({ triad }) => triad.label).join(', ');

  return (
    <svg
      viewBox={`0 0 ${width} ${HEIGHT}`}
      style={{ flex: `${width} 1 ${width}px`, maxWidth: width * 1.25 }}
      className="block min-w-0 cursor-pointer"
      // The chord chart's buttons are the keyboard's way to the same choice
      onClick={pickAt}
      role="img"
      aria-label={`Bar ${number}, ${chords.join(' then ')}. ${describeBar(events)}${triadNames && `. Triads: ${triadNames}`}`}
    >
      {selectedSlot !== undefined && (
        <rect
          x={slotX(selectedSlot)}
          y={0}
          width={slotX(selectedSlot + 1) - slotX(selectedSlot)}
          height={HEIGHT}
          rx={4}
          className="fill-blue-100 dark:fill-blue-950"
        />
      )}
      <g className="stroke-gray-300 dark:stroke-gray-600" strokeWidth={1}>
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={0} x2={width} y1={stringY(i)} y2={stringY(i)} />
        ))}
      </g>
      <g className="stroke-gray-500 dark:stroke-gray-400" strokeWidth={1}>
        <line x1={0.5} x2={0.5} y1={TOP} y2={BOTTOM} />
        <line x1={width - 0.5} x2={width - 0.5} y1={TOP} y2={BOTTOM} />
      </g>
      <text x={3} y={11} className={`${softText} text-[11px]`}>
        {number}
        <tspan dx={6} className={`${inkText} text-[12px] font-semibold`}>
          {chords.join('  ')}
        </tspan>
        {length !== meterLength(meter) && <tspan dx={6}>{(length * 8) / (4 * BEAT)}/8</tspan>}
      </text>

      {silent ? (
        <text
          x={width / 2}
          y={(TOP + BOTTOM) / 2}
          textAnchor="middle"
          dominantBaseline="central"
          className={`${softText} text-[11px]`}
        >
          rest
        </text>
      ) : (
        events.map((event, i) => {
          const { start, value, dotted, triplet, notes, tied, techniques } = event;
          const cx = x(start);
          const next = events[i + 1];
          const previous = events[i - 1];
          const nextX = next ? x(next.start) : width - 4;
          if (notes.length === 0) {
            return (
              <text
                key={start}
                x={cx}
                y={(TOP + BOTTOM) / 2}
                textAnchor="middle"
                dominantBaseline="central"
                className={`${softText} text-[10px]`}
              >
                {value >= 8 ? '·' : 'rest'}
              </text>
            );
          }
          const top = Math.min(...notes.map(({ stringIndex }) => stringY(stringIndex)));
          const beams = beamCount(event);
          const joins = beams > 0 && beamCount(next) > 0 && beatOf(event) === beatOf(next);
          const joined = beams > 0 && beamCount(previous) > 0 && beatOf(event) === beatOf(previous);
          // Only the last note of a stack bends
          const bendY = stringY(notes[notes.length - 1].stringIndex) - 2;
          const bend = techniques.includes('b') ? 'full' : techniques.includes('q') ? '½' : null;
          const bracket = brackets.find(({ from, to }) => from <= start && start <= to);
          const slur = (techniques.includes('h') || techniques.includes('p')) && next;
          // The middle note of each triplet carries its 3
          const run = events
            .slice(0, i)
            .reduceRight(
              (count, e) =>
                count.open && e.triplet
                  ? { n: count.n + 1, open: true }
                  : { ...count, open: false },
              { n: 0, open: true }
            ).n;

          return (
            <g key={start}>
              {notes.map(({ stringIndex, fret }) => {
                const text = fret === null ? '×' : tied ? `(${fret})` : String(fret);
                const half = text.length > 2 ? 11 : text.length > 1 ? 9 : 6;
                const y = stringY(stringIndex);
                const note = outsideAt(start, stringIndex);
                const active = note !== undefined && note.id === activeId;
                return (
                  <g
                    key={stringIndex}
                    // The list under the tab is the keyboard's way to the same explanations
                    onClick={
                      note &&
                      ((event) => {
                        event.stopPropagation();
                        onPick(index, slotAt(chords.length, start, events), note);
                      })
                    }
                    className={note && 'cursor-pointer'}
                  >
                    {note ? (
                      <rect
                        x={cx - 10}
                        y={y - 8}
                        width={20}
                        height={16}
                        rx={8}
                        strokeWidth={1.5}
                        className={
                          active
                            ? 'fill-amber-500 stroke-amber-700 dark:fill-amber-400 dark:stroke-amber-200'
                            : 'fill-amber-100 stroke-amber-600 dark:fill-amber-950 dark:stroke-amber-400'
                        }
                      />
                    ) : bracket && fret !== null ? (
                      <rect
                        x={cx - 10}
                        y={y - 7}
                        width={20}
                        height={14}
                        rx={7}
                        className={
                          bracket.triad.id === activeTriadId
                            ? 'fill-emerald-400 dark:fill-emerald-600'
                            : 'fill-emerald-100 dark:fill-emerald-900'
                        }
                      />
                    ) : (
                      <rect
                        x={cx - half}
                        y={y - 6}
                        width={half * 2}
                        height={12}
                        className={
                          selectedSlot === slotAt(chords.length, start, events)
                            ? 'fill-blue-100 dark:fill-blue-950'
                            : 'fill-white dark:fill-gray-900'
                        }
                      />
                    )}
                    <text
                      x={cx}
                      y={y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={`text-[13px] font-semibold tabular-nums ${
                        active ? 'fill-gray-950' : tied ? softText : inkText
                      }`}
                    >
                      {text}
                    </text>
                  </g>
                );
              })}

              <g
                className="stroke-gray-700 dark:stroke-gray-300"
                strokeWidth={1.25}
                fill="none"
                strokeLinecap="round"
              >
                {/* Rhythm: a half note has a short stem, a whole note none */}
                {value > 1 && (
                  <line
                    x1={cx}
                    x2={cx}
                    y1={value === 2 ? STEM_TOP + 9 : STEM_TOP}
                    y2={STEM_BOTTOM}
                  />
                )}
                {Array.from({ length: beams }, (_, beam) => {
                  const y = STEM_BOTTOM - beam * 5;
                  const reaches = joins && beamCount(next) > beam;
                  if (!reaches && joined && beamCount(previous) > beam) return null;
                  return (
                    <line
                      key={beam}
                      x1={cx}
                      x2={reaches ? nextX : cx + 7}
                      y1={y}
                      y2={reaches || joins || joined ? y : y - 4}
                      strokeWidth={reaches ? 3 : 1.5}
                      strokeLinecap="butt"
                    />
                  );
                })}
                {slur && (
                  <path
                    d={`M ${cx} ${top - 9} Q ${(cx + nextX) / 2} ${top - 16} ${nextX} ${top - 9}`}
                  />
                )}
                {techniques.includes('/') &&
                  notes.map(({ stringIndex, fret }) => {
                    const target = (next ?? after)?.notes.find(
                      (n) => n.stringIndex === stringIndex
                    );
                    const rise = (target?.fret ?? Infinity) < (fret ?? 0) ? -4 : 4;
                    return (
                      <line
                        key={stringIndex}
                        x1={cx + 9}
                        x2={Math.max(cx + 13, nextX - 9)}
                        y1={stringY(stringIndex) + rise}
                        y2={stringY(stringIndex) - rise}
                      />
                    );
                  })}
                {/* A held note is bent already, so only its release is drawn */}
                {bend && !tied && (
                  <path
                    d={`M ${cx + 9} ${bendY} Q ${cx + 15} ${bendY - 2} ${cx + 15} ${top - 19} m -3 5 l 3 -5 l 3 5`}
                  />
                )}
                {bend && techniques.includes('r') && (
                  <path d={`M ${cx + 21} ${top - 19} l 0 12 m -3 -5 l 3 5 l 3 -5`} />
                )}
                {techniques.includes('~') && (
                  <path d={`M ${cx - 6} ${top - 12} q 3 -4 6 0 t 6 0 t 6 0 t 6 0`} />
                )}
              </g>
              {bend && !tied && (
                <text
                  x={cx + 15}
                  y={top - 21}
                  textAnchor="middle"
                  className={`${softText} text-[10px]`}
                >
                  {bend}
                </text>
              )}
              {slur && (
                <text
                  x={(cx + nextX) / 2}
                  y={top - 16}
                  textAnchor="middle"
                  className={`${softText} text-[10px]`}
                >
                  {techniques.includes('h') ? 'h' : 'p'}
                </text>
              )}
              {dotted && <circle cx={cx + 5} cy={STEM_BOTTOM - 4} r={1.6} className={inkText} />}
              {triplet && run % 3 === 1 && (
                <text
                  x={cx}
                  y={TRIPLET_Y}
                  textAnchor="middle"
                  className={`${softText} text-[10px]`}
                >
                  3
                </text>
              )}
            </g>
          );
        })
      )}
      {brackets.map(({ triad, run, from, to, opens, closes }) => {
        const left = opens ? x(from) - 9 : 0;
        const right = closes ? x(to) + 9 : width;
        const active = triad.id === activeTriadId;
        return (
          <g
            key={`${triad.id} ${from}`}
            // The list under the tab is the keyboard's way to the same triads
            onClick={(event) => {
              event.stopPropagation();
              onPickTriad({ triad, run });
            }}
          >
            <rect
              x={left}
              y={TRIAD_Y - 6}
              width={right - left}
              height={HEIGHT - TRIAD_Y + 6}
              fill="transparent"
            />
            <path
              d={`M ${left} ${TRIAD_Y - (opens ? 5 : 0)} V ${TRIAD_Y} H ${right} V ${TRIAD_Y - (closes ? 5 : 0)}`}
              fill="none"
              strokeWidth={active ? 3 : 1.5}
              className="stroke-emerald-700 dark:stroke-emerald-400"
            />
            <text
              x={(left + right) / 2}
              y={TRIAD_Y + 13}
              textAnchor="middle"
              className="fill-emerald-800 text-[11px] font-semibold dark:fill-emerald-300"
            >
              {triad.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Guitar tab with the rhythm under it. Bars wrap to the width they are given.
 * Notes outside the scale are ringed in amber, triads are green with a bracket. Tab is written the same way for
 * left-handed players, so it never mirrors.
 */
export default function TabDisplay({
  bars,
  chords,
  firstBar,
  selectedSlot,
  ...outsideProps
}: MarkProps & {
  bars: readonly (readonly TabEvent[])[];
  /** Chord names over each bar */
  chords: readonly (readonly string[])[];
  /** The picked chord of a bar, by the bar's index */
  selectedSlot: (bar: number) => number | undefined;
  /** Number of the first bar, counted from the start of the song */
  firstBar: number;
}) {
  return (
    <div className="flex flex-wrap gap-y-3">
      {bars.map((events, index) => (
        <Bar
          key={index}
          events={events}
          index={index}
          after={bars[index + 1]?.[0]}
          number={firstBar + index}
          chords={chords[index]}
          selectedSlot={selectedSlot(index)}
          {...outsideProps}
        />
      ))}
    </div>
  );
}
