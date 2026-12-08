/**
 * The circle of fifths: major keys on the outer ring, their relative minors
 * inside, C at the top. The three bottom cells (B/C♭, F♯/G♭, C♯/D♭) hold two
 * keys each, sharp spelling outside and flat spelling inside, and each half
 * is its own button.
 */

import { useEffect, useRef, type KeyboardEvent } from 'react';
import {
  diatonicChords,
  keyName,
  MAX_ACCIDENTALS,
  spellNote,
  tonic,
  type KeyMode,
  type MusicalKey,
} from '@/shared/utils/keys';

const MINOR_IN = 72;
const MAJOR_IN = 120;
const MAJOR_OUT = 172;
const SIGNATURE_R = 188;
const CELL_DEGREES = 30;

interface Target {
  key: MusicalKey;
  /** Position round the circle, 0 = top (C), clockwise */
  cell: number;
  r0: number;
  r1: number;
  /** One of two keys sharing a cell; labels shrink to fit */
  half: boolean;
}

const mod = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;
const sameKey = (a: MusicalKey, b: MusicalKey) => a.fifths === b.fifths && a.mode === b.mode;
const id = (key: MusicalKey) => `${key.mode}${key.fifths}`;

function point(r: number, degrees: number): string {
  const radians = (degrees * Math.PI) / 180;
  return `${(r * Math.sin(radians)).toFixed(2)} ${(-r * Math.cos(radians)).toFixed(2)}`;
}

/** Ring segment between two radii, centred on a cell */
function sectorPath(cell: number, r0: number, r1: number): string {
  const a0 = cell * CELL_DEGREES - CELL_DEGREES / 2;
  const a1 = a0 + CELL_DEGREES;
  return [
    `M ${point(r1, a0)}`,
    `A ${r1} ${r1} 0 0 1 ${point(r1, a1)}`,
    `L ${point(r0, a1)}`,
    `A ${r0} ${r0} 0 0 0 ${point(r0, a0)}`,
    'Z',
  ].join(' ');
}

function buildTargets(): Target[] {
  const targets: Target[] = [];
  for (const mode of ['major', 'minor'] as const satisfies readonly KeyMode[]) {
    const [inner, outer] = mode === 'major' ? [MAJOR_IN, MAJOR_OUT] : [MINOR_IN, MAJOR_IN];
    for (let fifths = -MAX_ACCIDENTALS; fifths <= MAX_ACCIDENTALS; fifths++) {
      const cell = mod(fifths, 12);
      // Shares its cell when its enharmonic twin, twelve fifths away, is a key too
      const half = fifths + 12 <= MAX_ACCIDENTALS || fifths - 12 >= -MAX_ACCIDENTALS;
      const middle = (inner + outer) / 2;
      const [r0, r1] = !half ? [inner, outer] : fifths > 0 ? [middle, outer] : [inner, middle];
      targets.push({ key: { fifths, mode }, cell, r0, r1, half });
    }
  }
  return targets;
}

const TARGETS = buildTargets();

/** Numeral shown on each wheel key that is a chord of the selected key */
function numeralsFor(selected: MusicalKey): Map<string, string> {
  const numerals = new Map<string, string>();
  for (const chord of diatonicChords(selected)) {
    if (chord.quality === 'diminished') continue;
    const mode: KeyMode = chord.quality;
    const fifths = mode === 'major' ? chord.root : chord.root - 3;
    // A chord past seven accidentals (G♯ in C♯ major) lights its enharmonic cell
    const target =
      TARGETS.find((t) => t.key.mode === mode && t.key.fifths === fifths) ??
      TARGETS.find((t) => t.key.mode === mode && t.cell === mod(fifths, 12));
    if (target) numerals.set(id(target.key), chord.numeral);
  }
  return numerals;
}

function signatureLabel(fifths: number): string {
  if (fifths === 0) return '';
  return `${Math.abs(fifths)}${fifths > 0 ? '♯' : '♭'}`;
}

function accessibleLabel(key: MusicalKey): string {
  const count = Math.abs(key.fifths);
  const signature =
    count === 0
      ? 'no sharps or flats'
      : `${count} ${key.fifths > 0 ? 'sharp' : 'flat'}${count === 1 ? '' : 's'}`;
  return `${keyName(key)}, ${signature}`;
}

interface CircleWheelProps {
  selected: MusicalKey;
  onSelect: (key: MusicalKey) => void;
}

export default function CircleWheel({ selected, onSelect }: CircleWheelProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const numerals = numeralsFor(selected);

  // Arrow keys change the selection; keep keyboard focus on the selected key
  useEffect(() => {
    const svg = svgRef.current;
    if (svg?.contains(document.activeElement)) {
      svg.querySelector<SVGGElement>('[aria-pressed="true"]')?.focus();
    }
  }, [selected]);

  const handleKeyDown = (event: KeyboardEvent, key: MusicalKey) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(key);
    }
  };

  const signatureCells = Array.from({ length: 12 }, (_, cell) =>
    TARGETS.filter((t) => t.key.mode === 'major' && t.cell === cell)
      .sort((a, b) => b.key.fifths - a.key.fifths)
      .map((t) => signatureLabel(t.key.fifths))
      .filter(Boolean)
      .join('/')
  );

  return (
    <svg
      ref={svgRef}
      viewBox="-200 -200 400 400"
      className="w-full max-w-md mx-auto select-none"
      role="group"
      aria-label="Circle of fifths"
    >
      {signatureCells.map((label, cell) => {
        const [x, y] = point(SIGNATURE_R, cell * CELL_DEGREES).split(' ');
        return (
          <text
            key={cell}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="11"
            className="fill-gray-500 dark:fill-gray-400"
            aria-hidden="true"
          >
            {label}
          </text>
        );
      })}

      {TARGETS.map((target) => {
        const { key, cell, r0, r1, half } = target;
        const isSelected = sameKey(key, selected);
        const numeral = numerals.get(id(key));
        const inWedge = numeral !== undefined;
        const minor = key.mode === 'minor';
        const name = spellNote(tonic(key)) + (minor ? 'm' : '');
        const middle = (r0 + r1) / 2;
        const fontSize = (minor ? 13 : 17) * (half ? 0.8 : 1);
        const [labelX, labelY] = point(half ? middle : middle + 4, cell * CELL_DEGREES).split(' ');
        const [numeralX, numeralY] = point(r0 + 8, cell * CELL_DEGREES).split(' ');

        const fill = isSelected
          ? 'fill-blue-600 dark:fill-blue-500'
          : inWedge
            ? 'fill-blue-100 dark:fill-blue-900 group-hover:fill-blue-200 dark:group-hover:fill-blue-800'
            : `${minor ? 'fill-gray-50 dark:fill-gray-800' : 'fill-white dark:fill-gray-900'} group-hover:fill-gray-100 dark:group-hover:fill-gray-700`;
        const textFill = isSelected
          ? 'fill-white'
          : inWedge
            ? 'fill-blue-900 dark:fill-blue-100'
            : 'fill-gray-800 dark:fill-gray-100';

        return (
          <g
            key={id(key)}
            role="button"
            tabIndex={isSelected ? 0 : -1}
            aria-pressed={isSelected}
            aria-label={accessibleLabel(key) + (numeral ? `, chord ${numeral}` : '')}
            onClick={() => onSelect(key)}
            onKeyDown={(event) => handleKeyDown(event, key)}
            className="group cursor-pointer outline-none focus-visible:[&>path]:stroke-blue-500 focus-visible:[&>path]:stroke-[3]"
          >
            <path
              d={sectorPath(cell, r0, r1)}
              className={`${fill} stroke-gray-300 dark:stroke-gray-600 transition-colors`}
              strokeWidth="1"
            />
            <text
              x={labelX}
              y={labelY}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={fontSize}
              fontWeight={isSelected || !minor ? 600 : 500}
              className={`${textFill} pointer-events-none`}
            >
              {name}
              {half && numeral && (
                <tspan fontSize={fontSize * 0.65} dx="2">
                  {numeral}
                </tspan>
              )}
            </text>
            {!half && numeral && (
              <text
                x={numeralX}
                y={numeralY}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9"
                className={`${textFill} pointer-events-none`}
              >
                {numeral}
              </text>
            )}
          </g>
        );
      })}

      <text
        x="0"
        y="-6"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="24"
        fontWeight="700"
        className="fill-gray-900 dark:fill-gray-100"
        aria-hidden="true"
      >
        {spellNote(tonic(selected))}
      </text>
      <text
        x="0"
        y="18"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="12"
        className="fill-gray-500 dark:fill-gray-400"
        aria-hidden="true"
      >
        {selected.mode}
      </text>
    </svg>
  );
}
