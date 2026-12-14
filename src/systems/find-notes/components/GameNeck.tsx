import type { ReactNode } from 'react';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import Toolbar from '@/shared/components/Toolbar';
import type { FretNumber, StringIndex } from '@/shared/types/core';
import type { NeckDot } from '@/shared/utils/neckDots';
import { MISSED_COLOR, RIGHT_COLOR, WRONG_COLOR } from '../utils/gameNeck';

interface GameNeckProps {
  neck: ReadonlyMap<string, NeckDot>;
  onFretSelect: (stringIndex: StringIndex, fret: FretNumber) => void;
  /** What the line under the neck says, such as the marks so far */
  status: ReactNode;
  /** Dimmed and deaf to taps, for a round that has not started */
  idle?: boolean;
}

/** Taps on an idle neck do nothing */
const ignoreTap = () => {};

/** The neck to tap, with the round's status under it; never note names */
export function GameNeck({ neck, onFretSelect, status, idle = false }: GameNeckProps) {
  return (
    <div
      className={`transition-opacity duration-200 ${idle ? 'pointer-events-none opacity-50' : ''}`}
      aria-disabled={idle || undefined}
    >
      <FretboardDisplay
        joined
        showNoteNames={false}
        neck={neck}
        onFretSelect={idle ? ignoreTap : onFretSelect}
        ariaLabel="Guitar fretboard: tap the frets of the notes asked for"
      />
      <Toolbar label="Round status" joined>
        <span
          className="ml-auto min-h-9 px-2 py-2 text-sm text-gray-600 dark:text-gray-400"
          aria-live="polite"
        >
          {status}
        </span>
      </Toolbar>
    </div>
  );
}

/** Colours of a graded round, for the line under the neck */
const GRADE_LEGEND = [
  { color: RIGHT_COLOR, text: 'right' },
  { color: WRONG_COLOR, text: 'wrong' },
  { color: MISSED_COLOR, text: 'missed' },
];

/** Dots naming the colours of a graded round */
export function GradeLegend() {
  return (
    <span className="flex gap-3">
      {GRADE_LEGEND.map(({ color, text }) => (
        <span key={text} className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
          {text}
        </span>
      ))}
    </span>
  );
}

const keyTone = {
  dark: 'border-white/30 text-white/80 dark:border-gray-900/20 dark:text-gray-600',
  light: 'border-gray-900/15 text-gray-500 dark:border-white/15 dark:text-gray-400',
};

/** The Space keycap inside the button Space presses, dark or light like the button */
export function SpaceKey({ tone = 'dark' }: { tone?: keyof typeof keyTone }) {
  return (
    <kbd
      aria-hidden="true"
      className={`hidden rounded border px-1 py-0.5 font-sans sm:inline-block text-[11px] leading-none ${keyTone[tone]}`}
    >
      Space
    </kbd>
  );
}
