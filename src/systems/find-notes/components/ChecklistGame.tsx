import { useMemo, useState } from 'react';
import {
  checklistGoals,
  checklistTargets,
  noteName,
  stringName,
  type ChecklistTarget,
} from '../utils/findNotes';
import { useMarkedRound } from '../hooks/useMarkedRound';
import { GameNeck, GradeLegend } from './GameNeck';
import { panelClass, primaryButtonClass } from '../constants/styles';
import { clock } from '../hooks/useSeconds';
import { toolbarButtonClass, toolbarStateClass } from '@/shared/components/voicing/styles';

/**
 * Checklist: twelve notes, one for each fret from 1 to 12, each named with its
 * string. The player marks them in any order and sees what was right on Done.
 */
export default function ChecklistGame() {
  const [targets, setTargets] = useState(() => checklistTargets(Math.random));
  const goals = useMemo(() => checklistGoals(targets), [targets]);
  const round = useMarkedRound(goals);
  const { result } = round;

  const newList = () => {
    setTargets(checklistTargets(Math.random));
    round.reset();
  };
  const right = result ? result.found.filter(Boolean).length : 0;

  return (
    <>
      <section className={panelClass} aria-label="Notes to find">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 className="text-sm text-gray-600 dark:text-gray-400">
            One note on each of the first twelve frets. Mark them all, then press Done.
          </h2>
          <span className="font-mono text-sm tabular-nums text-gray-600 dark:text-gray-400">
            {clock(round.seconds)}
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {targets.map((target, index) => (
            <TargetCard
              key={`${target.fret}`}
              target={target}
              found={result ? result.found[index] : undefined}
            />
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {result ? (
            <>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {right} of {targets.length} right in {clock(round.seconds)}
                {result.wrong.size > 0 && `, ${result.wrong.size} wrong`}.
              </p>
              <button type="button" onClick={newList} className={primaryButtonClass}>
                New list
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={round.check}
                disabled={round.marks.size === 0}
                className={primaryButtonClass}
              >
                Done
              </button>
              <button
                type="button"
                onClick={newList}
                className={`${toolbarButtonClass} ${toolbarStateClass(false)}`}
              >
                New list
              </button>
            </>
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
