import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FretNumber, StringIndex } from '@/shared/types/core';
import {
  currentTarget,
  extendFlash,
  flashScore,
  flashTap,
  newFlash,
  noteName,
  randomTarget,
  stringName,
  FLASH_TIMES,
  type FlashTime,
  type Target,
} from '../utils/findNotes';
import SegmentedSwitch from '@/shared/components/SegmentedSwitch';
import { GameNeck, SpaceKey } from './GameNeck';
import {
  clockClass,
  primaryButtonClass,
  mutedPromptClass,
  promptClass,
  quietButtonClass,
  stripClass,
  subClass,
} from '../constants/styles';
import { clock, useSeconds } from '../hooks/useSeconds';
import { useSpaceKey } from '../hooks/useSpaceKey';
import { flashNeck } from '../utils/gameNeck';

const TIME_LABELS: Record<FlashTime, string> = {
  30: '30 s',
  60: '1 min',
  120: '2 min',
  300: '5 min',
};

/** How long Start spins through notes and strings before it lands, and how fast */
const SPIN_TICKS = 14;
const SPIN_TICK_MS = 70;

interface FlashGameProps {
  time: FlashTime;
  onTimeChange: (time: FlashTime) => void;
}

/** The prompt as the strip shows it: the note large, its string after it */
function Prompt({ target, muted = false }: { target: Target | null; muted?: boolean }) {
  return (
    <>
      <span className={`inline-block min-w-12 ${muted ? mutedPromptClass : promptClass}`}>
        {target ? noteName(target.pc) : '?'}
      </span>
      <span className={`ml-1 ${subClass}`}>
        on the {target ? stringName(target.stringIndex) : '?'} string
      </span>
    </>
  );
}

/**
 * Flash: one note on one string at a time, judged at once, as many as fit in
 * the chosen time. The prompt stays hidden until Start, which spins through
 * notes in the prompt and starts the clock as the first one lands.
 */
export default function FlashGame({ time, onTimeChange }: FlashGameProps) {
  const [game, setGame] = useState(() => newFlash(randomTarget(Math.random)));
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const elapsed = useSeconds(startedAt, startedAt !== null, time);
  const timeLeft = time - elapsed;
  const done = startedAt !== null && timeLeft === 0;
  const playing = startedAt !== null && !done;

  // The prompt the spin shows while it runs
  const [spinning, setSpinning] = useState<Target | null>(null);
  const spinTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(spinTimer.current), []);

  const selectFret = useCallback(
    (stringIndex: StringIndex, fret: FretNumber) => {
      if (!playing) return;
      const next = flashTap(game, stringIndex, fret);
      setGame(
        flashScore(next) > flashScore(game)
          ? extendFlash(next, randomTarget(Math.random, currentTarget(game)))
          : next
      );
    },
    [game, playing]
  );

  /** Spin through prompts, then start the round on the one it lands on */
  const start = useCallback(() => {
    setStartedAt(null);
    let ticks = 0;
    window.clearInterval(spinTimer.current);
    setSpinning(randomTarget(Math.random));
    spinTimer.current = window.setInterval(() => {
      ticks += 1;
      if (ticks < SPIN_TICKS) {
        setSpinning(randomTarget(Math.random));
        return;
      }
      window.clearInterval(spinTimer.current);
      setSpinning(null);
      setGame(newFlash(randomTarget(Math.random)));
      setStartedAt(Date.now());
    }, SPIN_TICK_MS);
  }, []);

  /** Back to the start, with the prompt hidden */
  const stop = () => {
    window.clearInterval(spinTimer.current);
    setSpinning(null);
    setGame(newFlash(randomTarget(Math.random)));
    setStartedAt(null);
  };

  const idle = startedAt === null;
  useSpaceKey((idle || done) && spinning === null ? start : null);

  const neck = useMemo(() => flashNeck(game.found, game.miss), [game]);
  const score = flashScore(game);

  return (
    <>
      <section className={stripClass} aria-label="Note to find">
        <p className="w-full min-w-0 sm:w-auto sm:flex-1" aria-live={spinning ? 'off' : 'polite'}>
          {spinning && <Prompt target={spinning} />}
          {!spinning && idle && <Prompt target={null} muted />}
          {playing && <Prompt target={currentTarget(game)} />}
          {done && (
            <>
              <span className={promptClass}>{score} notes</span>
              <span className={`ml-3 ${subClass}`}>
                in {TIME_LABELS[time]}
                {game.mistakes > 0 && `, ${game.mistakes} wrong`}
              </span>
            </>
          )}
        </p>
        {playing && <span className={subClass}>{score} found</span>}
        {(idle || done) && (
          <SegmentedSwitch
            ariaLabel="Time"
            value={time}
            onChange={onTimeChange}
            segments={FLASH_TIMES.map((value) => ({ value, label: TIME_LABELS[value] }))}
          />
        )}
        <span className={clockClass}>{clock(idle ? time : timeLeft)}</span>
        {playing ? (
          <button type="button" onClick={stop} className={quietButtonClass}>
            Stop
          </button>
        ) : (
          <button
            type="button"
            onClick={start}
            disabled={spinning !== null}
            className={primaryButtonClass}
          >
            {done ? 'Again' : 'Start'} <SpaceKey />
          </button>
        )}
      </section>

      <GameNeck
        neck={neck}
        onFretSelect={selectFret}
        idle={idle}
        status={idle ? '' : game.mistakes === 0 ? 'No mistakes' : `${game.mistakes} wrong`}
      />
    </>
  );
}
