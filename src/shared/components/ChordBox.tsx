/**
 * Chord Box Component
 *
 * Draws a chord as the vertical box chord charts use: strings run top to
 * bottom with the low E on the left, frets run down from the nut, and markers
 * above the nut show open (o) and muted (x) strings. The box shows a 5-fret
 * window, and every fret row is numbered on the left, inlay frets in bold.
 * For a left-handed player the box is mirrored: low E and the fret numbers
 * move to the right, and the arrow keys still move focus the way they point.
 * The nut is drawn thick only when the window starts at the first fret. The
 * caller owns the window and slides it freely; a dot outside it shows as an
 * arrow and its fret number at the top or bottom edge of its string.
 *
 * With `onShapeChange` the box is also the input: an ARIA grid with one tab
 * stop, a roving focus cell, and tap or keyboard edits. Without it the box is
 * a read-only picture.
 */

import { accidentals } from '@/shared/utils/accidentals';
import { memo, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { UI_CONSTANTS } from '@/shared/constants/fretboard';
import { useHandedness } from '@/shared/hooks/handedness';
import type { ChordShape } from '@/shared/types/chordShape';
import type { StringLabel } from '@/shared/types/chordBox';
import {
  BOX_FRETS,
  columnOf,
  MAX_WINDOW_START,
  setString,
  STRING_COUNT,
  tapCell,
  tapNut,
} from '@/shared/utils/chordBox';

interface ChordBoxProps {
  /** One fret state per string, index 0 = high E */
  shape: ChordShape;
  /** Fret shown in the top row of the window */
  windowStart: number;
  /** Makes the box editable; leave out for a read-only picture */
  onShapeChange?: (shape: ChordShape) => void;
  /**
   * Called when the keyboard focus moves past the window's top or bottom row,
   * with the new start already kept between 1 and `MAX_WINDOW_START`
   */
  onWindowChange?: (start: number) => void;
  /** Note and interval under each string, index 0 = high E */
  labels?: readonly (StringLabel | null)[];
  /** Accessible name of the box, e.g. "Chord box" */
  label: string;
}

const STRING_NAMES = ['High E', 'B', 'G', 'D', 'A', 'Low E'];

// Geometry in SVG user units
/** Margin on the fret-number side of the grid */
const NUMBER_MARGIN = 40;
/** Margin on the other side */
const PLAIN_MARGIN = 20;
const STRING_GAP = 36;
const GRID_WIDTH = (STRING_COUNT - 1) * STRING_GAP;
const TOP = 36;
const FRET_GAP = 44;
const GRID_BOTTOM = TOP + BOX_FRETS * FRET_GAP;
const WIDTH = NUMBER_MARGIN + GRID_WIDTH + PLAIN_MARGIN;
/** Lane under the grid for dots below the window */
const BELOW_Y = GRID_BOTTOM + 14;
const LABELLED_HEIGHT = GRID_BOTTOM + 66;
/** Without labels the box ends just below the lane for dots under the window */
const PLAIN_HEIGHT = GRID_BOTTOM + 24;
const DOT_RADIUS = 13;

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
  label,
}: ChordBoxProps) {
  const editable = onShapeChange !== undefined;
  const height = labels ? LABELLED_HEIGHT : PLAIN_HEIGHT;
  // Mirrored for a left-handed player: fret numbers on the right, low E last
  const { leftHanded } = useHandedness();
  const gridLeft = leftHanded ? PLAIN_MARGIN : NUMBER_MARGIN;
  const gridRight = gridLeft + GRID_WIDTH;
  const stringX = (string: number) => gridLeft + columnOf(string, leftHanded) * STRING_GAP;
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
      case 'ArrowRight': {
        // Step a column on screen, so the arrow points where focus goes either way round
        const step = event.key === 'ArrowLeft' ? -1 : 1;
        const column = columnOf(string, leftHanded) + step;
        if (column < 0 || column >= STRING_COUNT) break;
        setFocus({ string: columnOf(column, leftHanded), row });
        break;
      }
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
      viewBox={`0 0 ${WIDTH} ${height}`}
      className="absolute inset-0 w-full h-full"
      {...(editable
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': `${label}: ${summary}` })}
    >
      {/* Fret lines, with a thick nut when the window starts at the first fret */}
      {rows.map((row) => (
        <line
          key={`fret-${row}`}
          x1={gridLeft}
          x2={gridRight}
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
            x={leftHanded ? gridRight + 12 : gridLeft - 12}
            y={rowY(row)}
            textAnchor={leftHanded ? 'start' : 'end'}
            dominantBaseline="central"
            className={
              inlay
                ? 'fill-gray-900 dark:fill-gray-100 text-[13px] font-semibold'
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
        return (
          <circle
            key={`dot-${string}`}
            cx={x}
            cy={rowY(row)}
            r={DOT_RADIUS}
            className="fill-blue-600 dark:fill-blue-500"
          />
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
              {accidentals(stringLabel.note)}
            </text>
            <text
              x={stringX(string)}
              y={GRID_BOTTOM + 52}
              className="fill-blue-700 dark:fill-blue-300 text-[12px]"
            >
              {accidentals(stringLabel.interval)}
            </text>
          </g>
        ) : null
      )}
    </svg>
  );

  return (
    <div className="relative w-60 max-w-full" style={{ aspectRatio: `${WIDTH} / ${height}` }}>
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
            const rowHeight = row === 0 ? TOP : FRET_GAP;
            return (
              <div
                key={row}
                role="row"
                className="absolute inset-x-0"
                style={{ top: percent(top, height), height: percent(rowHeight, height) }}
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
}

export default memo(ChordBox);
