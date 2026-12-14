import { useEffect, useMemo, useRef, useState } from 'react';
import { noteName, wholeNeckGoals } from '../utils/findNotes';
import { useMarkedRound } from '../hooks/useMarkedRound';
import { GameNeck, GradeLegend, NeckCover } from './GameNeck';
import { panelClass, primaryButtonClass } from '../constants/styles';
import { clock } from '../hooks/useSeconds';

/** How long Go spins through the notes before it lands, and how fast */
const SPIN_TICKS = 14;
const SPIN_TICK_MS = 70;

/** A random note other than `avoid` */
const randomNote = (avoid?: number) => {
  if (avoid === undefined) return Math.floor(Math.random() * 12);
  const pc = Math.floor(Math.random() * 11);
  return pc >= avoid ? pc + 1 : pc;
};

/** Taps before the note lands do nothing */
const ignoreTap = () => {};

/**
 * Whole neck: one note, every place it sits on every string, frets 0 to 21.
 * A card covers the neck until Go, which spins to a random note and starts the
 * clock as it lands. The player marks every place and sees what was right on
 * Done; Next spins to another note and starts again.
 */
export default function WholeNeckGame() {
  const [pc, setPc] = useState<number | null>(null);
  const goals = useMemo(() => (pc === null ? [] : wholeNeckGoals(pc)), [pc]);
  const round = useMarkedRound(goals);
  const { result } = round;
  const [live, setLive] = useState(false);

  // The note the spin shows while it runs
  const [spinning, setSpinning] = useState<number | null>(null);
  const spinTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(spinTimer.current), []);

  /** Cover the neck, spin to a new note, and start the round when it lands */
  const go = () => {
    round.reset();
    setLive(false);
    let ticks = 0;
    window.clearInterval(spinTimer.current);
    spinTimer.current = window.setInterval(() => {
      ticks += 1;
      if (ticks < SPIN_TICKS) {
        setSpinning(randomNote());
        return;
      }
      window.clearInterval(spinTimer.current);
      setSpinning(null);
      setPc((current) => randomNote(current ?? undefined));
      round.begin();
      setLive(true);
    }, SPIN_TICK_MS);
  };

  /** Clear the marks and cover the neck again, to wait for Go */
  const startOver = () => {
    window.clearInterval(spinTimer.current);
    setSpinning(null);
    round.reset();
    setLive(false);
  };

  const note = pc === null || !live ? '…' : noteName(pc);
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
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Every string, open strings and frets up to 21. Press Done when you have them all.
        </p>
        {live && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {result ? (
              <>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {right} of {goals.length} {note}s in {clock(round.seconds)}
                  {result.wrong.size > 0 && `, ${result.wrong.size} wrong`}.
                </p>
                <button type="button" onClick={go} className={primaryButtonClass}>
                  Next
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
        )}
      </section>

      <GameNeck
        neck={round.neck}
        onFretSelect={live ? round.selectFret : ignoreTap}
        onStartOver={startOver}
        status={result ? <GradeLegend /> : `${round.marks.size} marked`}
        cover={
          !live && (
            <NeckCover>
              <p
                className="w-24 rounded-lg bg-gray-100 py-3 text-4xl font-semibold tabular-nums text-gray-900 dark:bg-gray-700 dark:text-gray-100"
                aria-live="polite"
              >
                {spinning === null ? '?' : noteName(spinning)}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Go picks a note. The round starts as soon as it lands.
              </p>
              <button
                type="button"
                onClick={go}
                disabled={spinning !== null}
                className={primaryButtonClass}
              >
                Go
              </button>
            </NeckCover>
          )
        }
      />
    </>
  );
}
