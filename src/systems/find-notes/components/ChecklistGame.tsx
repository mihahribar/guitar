import { useCallback, useMemo, useState } from 'react';
import {
  checklistGoals,
  checklistTargets,
  noteName,
  stringName,
  type ChecklistTarget,
} from '../utils/findNotes';
import { useFretCount } from '@/shared/hooks/fretCount';
import { useMarkedRound } from '../hooks/useMarkedRound';
import { useSpaceKey } from '../hooks/useSpaceKey';
import { GameNeck, GradeLegend, SpaceKey } from './GameNeck';
import {
  clockClass,
  primaryButtonClass,
  quietButtonClass,
  stripClass,
  subClass,
} from '../constants/styles';
import { clock } from '../hooks/useSeconds';

/**
 * Checklist: one note on each string, such as C on the A string. The list and
 * the neck are there at once, and the clock starts on the first mark. The
 * player marks the notes in any order and sees what was right on Done.
 */
export default function ChecklistGame() {
  const [targets, setTargets] = useState(() => checklistTargets(Math.random));
  const { fretCount } = useFretCount();
  const goals = useMemo(() => checklistGoals(targets, fretCount), [targets, fretCount]);
  const round = useMarkedRound(goals);
  const { result, started, reset, check } = round;
  const canCheck = started && !result && round.marks.size > 0;

  const newList = useCallback(() => {
    setTargets(checklistTargets(Math.random));
    reset();
  }, [reset]);
  useSpaceKey(result ? newList : canCheck ? check : null);

  const right = result ? result.found.filter(Boolean).length : 0;
  const line = result
    ? `${right} of ${targets.length} right in ${clock(round.seconds)}${result.wrong.size > 0 ? `, ${result.wrong.size} wrong` : ''}`
    : started
      ? 'Mark one of each, then press Done'
      : 'One note on each string. The clock starts on your first mark';

  return (
    <>
      <section className={stripClass} aria-label="Notes to find">
        <p
          className={`w-full min-w-0 sm:w-auto sm:flex-1 ${result ? 'font-medium text-gray-900 dark:text-gray-100' : subClass}`}
        >
          {line}
        </p>
        <span className={clockClass}>{clock(round.seconds)}</span>
        {!started && (
          <button type="button" onClick={newList} className={quietButtonClass}>
            New list
          </button>
        )}
        {started && !result && (
          <>
            <button type="button" onClick={reset} className={quietButtonClass}>
              Start over
            </button>
            <button
              type="button"
              onClick={check}
              disabled={!canCheck}
              className={primaryButtonClass}
            >
              Done <SpaceKey />
            </button>
          </>
        )}
        {result && (
          <button type="button" onClick={newList} className={primaryButtonClass}>
            New list <SpaceKey />
          </button>
        )}
        <ul className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {targets.map((target, index) => (
            <TargetCard
              key={target.stringIndex}
              target={target}
              found={result ? result.found[index] : undefined}
            />
          ))}
        </ul>
      </section>

      <GameNeck
        neck={round.neck}
        onFretSelect={round.selectFret}
        status={result ? <GradeLegend /> : started ? `${round.marks.size} marked` : ''}
      />
    </>
  );
}

/** A note to find; once graded, ticked or given the fret it was missed at */
function TargetCard({ target, found }: { target: ChecklistTarget; found?: boolean }) {
  const tone =
    found === undefined
      ? 'bg-gray-50 text-gray-900 dark:bg-gray-700/50 dark:text-gray-100'
      : found
        ? 'bg-green-50 text-green-800 dark:bg-green-900/30 dark:text-green-200'
        : 'bg-amber-50 text-amber-900 dark:bg-amber-900/30 dark:text-amber-100';
  return (
    <li className={`flex items-baseline gap-2 rounded-lg px-3 py-2 ${tone}`}>
      <span className="text-lg font-medium">{noteName(target.pc)}</span>
      <span className="whitespace-nowrap text-sm opacity-75">
        on {stringName(target.stringIndex)}
      </span>
      {found !== undefined && (
        <span
          className="ml-auto text-sm tabular-nums"
          aria-label={found ? 'right' : `missed, fret ${target.fret}`}
        >
          {found ? '✓' : target.fret}
        </span>
      )}
    </li>
  );
}
