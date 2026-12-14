import { useMemo, useState } from 'react';
import {
  checklistGoals,
  checklistTargets,
  noteName,
  stringName,
  type ChecklistTarget,
} from '../utils/findNotes';
import { useMarkedRound } from '../hooks/useMarkedRound';
import { GameNeck, GradeLegend, NeckCover } from './GameNeck';
import { panelClass, primaryButtonClass } from '../constants/styles';
import { clock } from '../hooks/useSeconds';
import { toolbarButtonClass, toolbarStateClass } from '@/shared/components/voicing/styles';

/** Taps before Go do nothing */
const ignoreTap = () => {};

/**
 * Checklist: one note on each string, such as C on the A string. The list
 * shows at once and a card covers the neck until Go, which starts the clock.
 * The player marks the notes in any order and sees what was right on Done.
 */
export default function ChecklistGame() {
  const [targets, setTargets] = useState(() => checklistTargets(Math.random));
  const goals = useMemo(() => checklistGoals(targets), [targets]);
  const round = useMarkedRound(goals);
  const { result } = round;
  const [live, setLive] = useState(false);

  const go = () => {
    setLive(true);
    round.begin();
  };
  /** Clear the marks and cover the neck again; the list stays */
  const startOver = () => {
    round.reset();
    setLive(false);
  };
  const newList = () => {
    setTargets(checklistTargets(Math.random));
    startOver();
  };
  const right = result ? result.found.filter(Boolean).length : 0;

  return (
    <>
      <section className={panelClass} aria-label="Notes to find">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 className="text-sm text-gray-600 dark:text-gray-400">
            One note on each string. Mark them all, then press Done.
          </h2>
          <span className="font-mono text-sm tabular-nums text-gray-600 dark:text-gray-400">
            {clock(round.seconds)}
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {targets.map((target, index) => (
            <TargetCard
              key={target.stringIndex}
              target={target}
              found={result ? result.found[index] : undefined}
            />
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {result && (
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {right} of {targets.length} right in {clock(round.seconds)}
              {result.wrong.size > 0 && `, ${result.wrong.size} wrong`}.
            </p>
          )}
          {live && !result && (
            <button
              type="button"
              onClick={round.check}
              disabled={round.marks.size === 0}
              className={primaryButtonClass}
            >
              Done
            </button>
          )}
          <button
            type="button"
            onClick={newList}
            className={
              result ? primaryButtonClass : `${toolbarButtonClass} ${toolbarStateClass(false)}`
            }
          >
            New list
          </button>
        </div>
      </section>

      <GameNeck
        neck={round.neck}
        onFretSelect={live ? round.selectFret : ignoreTap}
        onStartOver={startOver}
        cover={
          !live && (
            <NeckCover>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Read the list first
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                The neck opens and the clock starts when you press Go.
              </p>
              <button type="button" onClick={go} className={primaryButtonClass}>
                Go
              </button>
            </NeckCover>
          )
        }
        status={result ? <GradeLegend /> : `${round.marks.size} marked`}
      />
    </>
  );
}

/** A note to find; once graded, ticked or crossed */
function TargetCard({ target, found }: { target: ChecklistTarget; found?: boolean }) {
  const tone =
    found === undefined
      ? 'bg-gray-50 text-gray-900 ring-gray-900/10 dark:bg-gray-700/50 dark:text-gray-100 dark:ring-white/10'
      : found
        ? 'bg-green-50 text-green-800 ring-green-600/30 dark:bg-green-900/30 dark:text-green-200'
        : 'bg-amber-50 text-amber-900 ring-amber-600/30 dark:bg-amber-900/30 dark:text-amber-100';
  return (
    <li className={`flex items-baseline gap-2 rounded-md px-3 py-2 ring-1 ring-inset ${tone}`}>
      <span className="text-lg font-semibold">{noteName(target.pc)}</span>
      <span className="text-sm opacity-75">on {stringName(target.stringIndex)}</span>
      {found !== undefined && (
        <span className="ml-auto" aria-label={found ? 'right' : `missed, fret ${target.fret}`}>
          {found ? '✓' : target.fret}
        </span>
      )}
    </li>
  );
}
