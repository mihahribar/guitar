/**
 * Chord Box Component
 *
 * Draws a chord as the vertical box chord charts use: strings run top to
 * bottom with the low E on the left, frets run down from the nut, and markers
 * above the nut show open (o) and muted (x) strings. The box shows a 5-fret
 * window, and every fret row is numbered on the left, inlay frets in bold.
 * The nut is drawn thick only when the window starts at the first fret. The
 * window slides freely, and a dot outside it shows as an arrow and its fret
 * number at the top or bottom edge of its string.
 *
 * With `onShapeChange` the box is also the input: an ARIA grid with one tab
 * stop, a roving focus cell, and tap or keyboard edits. Without it the box is
 * a read-only picture, which the chord dictionary will use with `fingers` and
 * `barres`.
 */

import { memo, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { UI_CONSTANTS } from '../constants/fretboard';
import type { Barre, ChordShape, StringLabel } from '../types/chordBox';
import { BOX_FRETS, MAX_WINDOW_START, setString, tapCell, tapNut } from '../utils/chordBox';

interface ChordBoxProps {
  /** One fret state per string, index 0 = high E */
  shape: ChordShape;
  /** Fret shown in the top row of the window */
  windowStart: number;
  /** Makes the box editable; leave out for a read-only picture */
  onShapeChange?: (shape: ChordShape) => void;
  /** Called with a new window start, already kept between 1 and `MAX_WINDOW_START` */
  onWindowChange?: (start: number) => void;
  /** Note and interval under each string, index 0 = high E */
  labels?: readonly (StringLabel | null)[];
  /** Finger number in each fretted dot, index 0 = high E */
  fingers?: readonly (number | null)[];
  barres?: readonly Barre[];
  /** Accessible name of the box, e.g. "Chord box" */
  label: string;
}

const STRING_COUNT = 6;
const STRING_NAMES = ['High E', 'B', 'G', 'D', 'A', 'Low E'];

// Geometry in SVG user units
const LEFT = 40;
const STRING_GAP = 36;
const TOP = 36;
const FRET_GAP = 44;
const GRID_BOTTOM = TOP + BOX_FRETS * FRET_GAP;
const WIDTH = LEFT + (STRING_COUNT - 1) * STRING_GAP + 20;
/** Lane under the grid for dots below the window */
const BELOW_Y = GRID_BOTTOM + 14;
const HEIGHT = GRID_BOTTOM + 66;
const DOT_RADIUS = 13;

/** Column from the left; the low E (index 5) is drawn first */
const columnOf = (string: number) => STRING_COUNT - 1 - string;
const stringX = (string: number) => LEFT + columnOf(string) * STRING_GAP;
/** Vertical centre of window row 1-5; row 0 is above the nut */
const rowY = (row: number) => (row === 0 ? TOP / 2 : TOP + (row - 0.5) * FRET_GAP);

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

interface Focus {
  string: number;
  /** 0 = above the nut, 1-5 = frets of the window */
  row: number;
}

function describeString(fret: number | null): string {
  if (fret === null) return 'muted';
  if (fret === 0) return 'open';
  return `fret ${fret}`;
}

function ChordBox({
  shape,
  windowStart,
  onShapeChange,
  onWindowChange,
  labels,
  fingers,
  barres,
  label,
}: ChordBoxProps) {
  const editable = onShapeChange !== undefined;
  const [focus, setFocus] = useState<Focus>({ string: STRING_COUNT - 1, row: 1 });
  const gridRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef(new Map<string, HTMLDivElement>());

  // Move DOM focus with the roving cell, only while focus is already in the grid
  useEffect(() => {
    if (!gridRef.current?.contains(document.activeElement)) return;
    cellRefs.current.get(`${focus.string}:${focus.row}`)?.focus();
  }, [focus]);

  const fretOfRow = (row: number) => windowStart + row - 1;

  const activate = (string: number, row: number) => {
    if (!onShapeChange) return;
    onShapeChange(row === 0 ? tapNut(shape, string) : tapCell(shape, string, fretOfRow(row)));
  };

  const slideWindow = (delta: number) => {
    const next = windowStart + delta;
    if (!onWindowChange || next < 1 || next > MAX_WINDOW_START) return false;
    onWindowChange(next);
    return true;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { string, row } = focus;
    switch (event.key) {
      case 'ArrowLeft':
        setFocus({ string: Math.min(STRING_COUNT - 1, string + 1), row });
        break;
      case 'ArrowRight':
        setFocus({ string: Math.max(0, string - 1), row });
        break;
      case 'ArrowUp':
        if (row === 1 && slideWindow(-1)) break;
        setFocus({ string, row: Math.max(0, row - 1) });
        break;
      case 'ArrowDown':
        if (row === BOX_FRETS && slideWindow(1)) break;
        setFocus({ string, row: Math.min(BOX_FRETS, row + 1) });
        break;
      case 'Enter':
      case ' ':
        activate(string, row);
        break;
      case 'x':
      case 'X':
        onShapeChange?.(setString(shape, string, null));
        break;
      case 'o':
      case 'O':
        onShapeChange?.(setString(shape, string, 0));
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const strings = Array.from({ length: STRING_COUNT }, (_, string) => string);
  const rows = Array.from({ length: BOX_FRETS + 1 }, (_, row) => row);
  const summary = strings
    .slice()
    .reverse()
    .map((string) => `${STRING_NAMES[string]} ${describeString(shape[string])}`)
    .join(', ');

  const drawing = (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="absolute inset-0 w-full h-full"
      {...(editable
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': `${label}: ${summary}` })}
    >
      {/* Fret lines, with a thick nut when the window starts at the first fret */}
      {rows.map((row) => (
        <line
          key={`fret-${row}`}
          x1={LEFT}
          x2={stringX(0)}
          y1={TOP + row * FRET_GAP}
          y2={TOP + row * FRET_GAP}
          className="stroke-gray-400 dark:stroke-gray-500"
          strokeWidth={row === 0 && windowStart === 1 ? 6 : 1.5}
        />
      ))}
      {/* Every fret is numbered, so the window always says where on the neck it is.
          Inlay frets (3, 5, 7, 9, 12…) are bold, as the dots on a real neck stand out. */}
      {rows.slice(1).map((row) => {
        const fret = windowStart + row - 1;
        const inlay = (UI_CONSTANTS.FRET_MARKERS as readonly number[]).includes(fret);
        return (
          <text
            key={`number-${row}`}
            x={LEFT - 12}
            y={rowY(row)}
            textAnchor="end"
            dominantBaseline="central"
            className={
              inlay
                ? 'fill-gray-900 dark:fill-gray-100 text-[13px] font-bold'
                : 'fill-gray-500 dark:fill-gray-400 text-[12px]'
            }
          >
            {fret}
          </text>
        );
      })}

      {strings.map((string) => (
        <line
          key={`string-${string}`}
          x1={stringX(string)}
          x2={stringX(string)}
          y1={TOP}
          y2={GRID_BOTTOM}
          className="stroke-gray-500 dark:stroke-gray-400"
          strokeWidth={1.5}
        />
      ))}

      {barres
        ?.filter((barre) => barre.fret >= windowStart && barre.fret < windowStart + BOX_FRETS)
        .map((barre) => {
          const y = rowY(barre.fret - windowStart + 1);
          const x1 = Math.min(stringX(barre.fromString), stringX(barre.toString));
          const x2 = Math.max(stringX(barre.fromString), stringX(barre.toString));
          return (
            <rect
              key={`barre-${barre.fret}-${barre.fromString}`}
              x={x1 - DOT_RADIUS}
              y={y - DOT_RADIUS}
              width={x2 - x1 + DOT_RADIUS * 2}
              height={DOT_RADIUS * 2}
              rx={DOT_RADIUS}
              className="fill-blue-600 dark:fill-blue-500"
            />
          );
        })}

      {strings.map((string) => {
        const fret = shape[string];
        const x = stringX(string);
        if (fret === null) {
          const y = rowY(0);
          return (
            <g
              key={`marker-${string}`}
              className="stroke-gray-700 dark:stroke-gray-200"
              strokeWidth={2}
            >
              <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
              <line x1={x - 6} y1={y + 6} x2={x + 6} y2={y - 6} />
            </g>
          );
        }
        if (fret === 0) {
          return (
            <circle
              key={`marker-${string}`}
              cx={x}
              cy={rowY(0)}
              r={7}
              fill="none"
              className="stroke-gray-700 dark:stroke-gray-200"
              strokeWidth={2}
            />
          );
        }
        const row = fret - windowStart + 1;
        if (row < 1 || row > BOX_FRETS) {
          return (
            <text
              key={`edge-${string}`}
              x={x}
              y={row < 1 ? rowY(0) : BELOW_Y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-blue-700 dark:fill-blue-300 text-[12px] font-semibold"
            >
              {row < 1 ? '↑' : '↓'}
              {fret}
            </text>
          );
        }
        const finger = fingers?.[string];
        return (
          <g key={`dot-${string}`}>
            <circle
              cx={x}
              cy={rowY(row)}
              r={DOT_RADIUS}
              className="fill-blue-600 dark:fill-blue-500"
            />
            {finger != null && (
              <text
                x={x}
                y={rowY(row)}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-white text-[14px] font-semibold"
              >
                {finger}
              </text>
            )}
          </g>
        );
      })}

      {labels?.map((stringLabel, string) =>
        stringLabel ? (
          <g key={`label-${string}`} textAnchor="middle">
            <text
              x={stringX(string)}
              y={GRID_BOTTOM + 34}
              className="fill-gray-900 dark:fill-gray-100 text-[13px] font-semibold"
            >
              {stringLabel.note}
            </text>
            <text
              x={stringX(string)}
              y={GRID_BOTTOM + 52}
              className="fill-blue-700 dark:fill-blue-300 text-[12px]"
            >
              {stringLabel.interval}
            </text>
          </g>
        ) : null
      )}
    </svg>
  );

  const box = (
    <div className="relative w-60 max-w-full" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
      {drawing}
      {editable && (
        <div
          ref={gridRef}
          role="grid"
          aria-label={label}
          className="absolute inset-0"
          onKeyDown={handleKeyDown}
        >
          {rows.map((row) => {
            const top = row === 0 ? 0 : TOP + (row - 1) * FRET_GAP;
            const height = row === 0 ? TOP : FRET_GAP;
            return (
              <div
                key={row}
                role="row"
                className="absolute inset-x-0"
                style={{ top: percent(top, HEIGHT), height: percent(height, HEIGHT) }}
              >
                {strings.map((string) => {
                  const fret = shape[string];
                  const selected = row === 0 ? fret === 0 : fret === fretOfRow(row);
                  const cellLabel =
                    row === 0
                      ? `${STRING_NAMES[string]} string, ${describeString(fret)}`
                      : `${STRING_NAMES[string]} string, fret ${fretOfRow(row)}${selected ? ', selected' : ''}`;
                  const isFocus = focus.string === string && focus.row === row;
                  return (
                    <div
                      key={string}
                      ref={(element) => {
                        const key = `${string}:${row}`;
                        if (element) cellRefs.current.set(key, element);
                        else cellRefs.current.delete(key);
                      }}
                      role="gridcell"
                      aria-label={cellLabel}
                      aria-selected={selected}
                      tabIndex={isFocus ? 0 : -1}
                      onFocus={() => setFocus({ string, row })}
                      onClick={() => {
                        setFocus({ string, row });
                        activate(string, row);
                      }}
                      className="absolute top-0 bottom-0 cursor-pointer rounded-full hover:bg-blue-500/15 focus-visible:outline-2 focus-visible:outline-blue-500"
                      style={{
                        left: percent(stringX(string) - STRING_GAP / 2, WIDTH),
                        width: percent(STRING_GAP, WIDTH),
                      }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  if (!onWindowChange) return box;

  const buttonClass =
    'w-10 h-10 rounded-lg border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-blue-500 disabled:opacity-40 disabled:hover:border-gray-200 dark:disabled:hover:border-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

  return (
    <div className="flex items-center justify-center gap-4">
      {box}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          className={buttonClass}
          aria-label="Show lower frets"
          disabled={windowStart <= 1}
          onClick={() => slideWindow(-1)}
        >
          ▲
        </button>
        <button
          type="button"
          className={buttonClass}
          aria-label="Show higher frets"
          disabled={windowStart >= MAX_WINDOW_START}
          onClick={() => slideWindow(1)}
        >
          ▼
        </button>
        {onShapeChange && (
          // Mutes every string and keeps the window, so a new shape starts where the player is
          <button
            type="button"
            className={`${buttonClass} mt-4 text-xs font-medium`}
            aria-label="Clear the chord box"
            disabled={shape.every((fret) => fret === null)}
            onClick={() => onShapeChange(shape.map(() => null))}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export default memo(ChordBox);
