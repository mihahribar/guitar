import type { ReactNode } from 'react';
import FretboardDisplay from '@/shared/components/FretboardDisplay';
import Toolbar from '@/shared/components/Toolbar';
import type { FretNumber, StringIndex } from '@/shared/types/core';
import type { NeckDot } from '@/shared/utils/neckDots';
import { toolbarButtonClass, toolbarStateClass } from '@/shared/components/voicing/styles';
import { MISSED_COLOR, RIGHT_COLOR, WRONG_COLOR } from '../utils/gameNeck';

interface GameNeckProps {
  neck: ReadonlyMap<string, NeckDot>;
  onFretSelect: (stringIndex: StringIndex, fret: FretNumber) => void;
  onStartOver: () => void;
  /** What the right end of the toolbar says, such as the mistakes so far */
  status: ReactNode;
}

/** The neck to tap, with Start over and the round's status under it; never note names */
export function GameNeck({ neck, onFretSelect, onStartOver, status }: GameNeckProps) {
  return (
    <>
      <FretboardDisplay
        joined
        showNoteNames={false}
        neck={neck}
        onFretSelect={onFretSelect}
        ariaLabel="Guitar fretboard: tap the frets of the notes asked for"
      />
      <Toolbar label="Game controls" joined>
        <button
          type="button"
          onClick={onStartOver}
          className={`${toolbarButtonClass} ${toolbarStateClass(false)}`}
        >
          Start over
        </button>
        <span className="ml-auto px-2 text-sm text-gray-600 dark:text-gray-400" aria-live="polite">
          {status}
        </span>
      </Toolbar>
    </>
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
