import { useMemo, useState } from 'react';
import SegmentedSwitch from '@/shared/components/SegmentedSwitch';
import { noteName, wholeNeckGoals } from '../utils/findNotes';
import { useMarkedRound } from '../hooks/useMarkedRound';
import { GameNeck, GradeLegend } from './GameNeck';
import { panelClass, primaryButtonClass } from '../constants/styles';
import { clock } from '../hooks/useSeconds';

/** A perfect fourth: Next walks the notes round the cycle of fourths, as the classic drill does */
const FOURTH = 5;

const NOTE_SEGMENTS = Array.from({ length: 12 }, (_, pc) => ({ value: pc, label: noteName(pc) }));

/**
 * Whole neck: one note, every place it sits on every string, frets 0 to 21.
 * The player marks them all and sees what was right on Done. The round opens
 * on a random note; the note buttons pick another, and Next moves a fourth up.
 */
export default function WholeNeckGame() {
  const [pc, setPc] = useState(() => Math.floor(Math.random() * 12));
  const goals = useMemo(() => wholeNeckGoals(pc), [pc]);
  const round = useMarkedRound(goals);
  const { result } = round;
  const note = noteName(pc);

  const pick = (next: number) => {
    setPc(next);
    round.reset();
  };
  const right = result ? result.found.filter(Boolean).length : 0;

  return (
    <>
      <section className={panelClass} aria-label="Note to find">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Mark every {note} on the neck
          </h2>
          <span className="font-mono text-sm tabular-nums text-gray-600 dark:text-gray-400">
            {clock(round.seconds)}
          </span>
        </div>
        <div className="mt-3 flex justify-start">
          <SegmentedSwitch ariaLabel="Note" value={pc} onChange={pick} segments={NOTE_SEGMENTS} />
        </div>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Every string, open strings and frets up to 21. Press Done when you have them all.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {result ? (
            <>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {right} of {goals.length} {note}s in {clock(round.seconds)}
                {result.wrong.size > 0 && `, ${result.wrong.size} wrong`}.
              </p>
              <button
                type="button"
                onClick={() => pick((pc + FOURTH) % 12)}
                className={primaryButtonClass}
              >
                Next: {noteName((pc + FOURTH) % 12)}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={round.check}
              disabled={round.marks.size === 0}
              className={primaryButtonClass}
            >
              Done
            </button>
          )}
        </div>
      </section>

      <GameNeck
        neck={round.neck}
        onFretSelect={round.selectFret}
        onStartOver={round.reset}
        status={result ? <GradeLegend /> : `${round.marks.size} marked`}
      />
    </>
  );
}
