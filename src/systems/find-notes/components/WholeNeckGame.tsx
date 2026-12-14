import { useCallback, useMemo, useState } from 'react';
import { useFretCount } from '@/shared/hooks/fretCount';
import { noteName, wholeNeckGoals } from '../utils/findNotes';
import { useMarkedRound } from '../hooks/useMarkedRound';
import { useSpaceKey } from '../hooks/useSpaceKey';
import { GameNeck, GradeLegend, SpaceKey } from './GameNeck';
import {
  clockClass,
  primaryButtonClass,
  promptClass,
  quietButtonClass,
  stripClass,
  subClass,
} from '../constants/styles';
import { clock } from '../hooks/useSeconds';

const PITCH_CLASSES = Array.from({ length: 12 }, (_, pc) => pc);

/** A random note other than `avoid` */
const randomNote = (avoid: number | null) => {
  if (avoid === null) return Math.floor(Math.random() * 12);
  const pc = Math.floor(Math.random() * 11);
  return pc >= avoid ? pc + 1 : pc;
};

const noteKeyClass =
  'h-9 min-w-10 cursor-pointer rounded-lg px-2 text-sm font-medium text-gray-900 ring-1 ring-inset ring-gray-900/15 transition-colors hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-gray-100 dark:ring-white/15 dark:hover:bg-gray-700';

/**
 * Whole neck: one note, every place it sits on every string, from the open
 * string to the player's last fret.
 * The player picks the note, or lets Random pick one, and the clock starts with
 * the pick. The player marks every place and sees what was right on Done.
 */
export default function WholeNeckGame() {
  // The note asked last, kept while the picker shows so Random can avoid it
  const [pc, setPc] = useState<number | null>(null);
  const [live, setLive] = useState(false);
  const { fretCount } = useFretCount();
  const goals = useMemo(() => (pc === null ? [] : wholeNeckGoals(pc, fretCount)), [pc, fretCount]);
  const round = useMarkedRound(goals);
  const { result, reset, begin, check } = round;

  const pick = useCallback(
    (next: number) => {
      reset();
      setPc(next);
      setLive(true);
      begin();
    },
    [reset, begin]
  );
  const random = useCallback(() => pick(randomNote(pc)), [pick, pc]);
  /** Back to the picker */
  const choose = useCallback(() => {
    reset();
    setLive(false);
  }, [reset]);
  const canCheck = live && !result && round.marks.size > 0;
  useSpaceKey(!live ? random : result ? choose : canCheck ? check : null);

  const right = result ? result.found.filter(Boolean).length : 0;
  const note = pc === null ? '' : noteName(pc);

  return (
    <>
      <section className={stripClass} aria-label="Note to find">
        {!live ? (
          <div className="w-full min-w-0 sm:w-auto sm:flex-1">
            <p className={`mb-2 ${subClass}`}>Which note? The clock starts when you pick</p>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Note">
              {PITCH_CLASSES.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => pick(value)}
                  className={noteKeyClass}
                >
                  {noteName(value)}
                </button>
              ))}
              <button type="button" onClick={random} className={`${noteKeyClass} px-3 font-normal`}>
                Random
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="w-full min-w-0 sm:w-auto sm:flex-1" aria-live="polite">
              <span className={promptClass}>Every {note}</span>
              <span className={`ml-3 ${subClass}`}>
                {result
                  ? `${right} of ${goals.length} in ${clock(round.seconds)}${result.wrong.size > 0 ? `, ${result.wrong.size} wrong` : ''}`
                  : `open string to fret ${fretCount}`}
              </span>
            </p>
            <span className={clockClass}>{clock(round.seconds)}</span>
            {result ? (
              <>
                <button
                  type="button"
                  onClick={() => pc !== null && pick(pc)}
                  className={quietButtonClass}
                >
                  Same note again
                </button>
                <button type="button" onClick={choose} className={primaryButtonClass}>
                  Next note <SpaceKey />
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={choose} className={quietButtonClass}>
                  Change note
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
          </>
        )}
      </section>

      <GameNeck
        neck={round.neck}
        onFretSelect={round.selectFret}
        idle={!live}
        status={
          result ? (
            <GradeLegend />
          ) : live ? (
            `${round.marks.size} marked`
          ) : (
            'Space picks a random note'
          )
        }
      />
    </>
  );
}
