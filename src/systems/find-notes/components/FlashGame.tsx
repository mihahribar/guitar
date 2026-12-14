import { useCallback, useMemo, useState } from 'react';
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
} from '../utils/findNotes';
import SegmentedSwitch from '@/shared/components/SegmentedSwitch';
import { GameNeck, NeckCover } from './GameNeck';
import { panelClass, primaryButtonClass } from '../constants/styles';
import { clock, useSeconds } from '../hooks/useSeconds';
import { flashNeck } from '../utils/gameNeck';

const TIME_LABELS: Record<FlashTime, string> = {
  30: '30 s',
  60: '1 min',
  120: '2 min',
  300: '5 min',
};

interface FlashGameProps {
  time: FlashTime;
  onTimeChange: (time: FlashTime) => void;
}

/**
 * Flash: one note on one string at a time, judged at once, as many as fit in
 * the chosen time. The round and the clock start when the player presses Go;
 * until then a card with the time picker and Go covers the neck, and shows
 * the score when the time runs out.
 */
export default function FlashGame({ time, onTimeChange }: FlashGameProps) {
  const [game, setGame] = useState(() => newFlash(randomTarget(Math.random)));
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const elapsed = useSeconds(startedAt, startedAt !== null, time);
  const timeLeft = time - elapsed;
  const done = startedAt !== null && timeLeft === 0;
  const playing = startedAt !== null && !done;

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

  const neck = useMemo(() => flashNeck(game.found, game.miss), [game]);
  const current = currentTarget(game);
  const score = flashScore(game);

  const go = () => {
    setGame(newFlash(randomTarget(Math.random)));
    setStartedAt(Date.now());
  };

  /** Back to the start screen, with the time picker and Go */
  const startOver = () => {
    setGame(newFlash(randomTarget(Math.random)));
    setStartedAt(null);
  };

  const summary = done
    ? `${score} notes in ${TIME_LABELS[time]}${game.mistakes > 0 ? `, ${game.mistakes} wrong` : ''}`
    : 'Find each note as it shows';
  const startCard = (
    <>
      <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-gray-100">{summary}</p>
      <SegmentedSwitch
        ariaLabel="Time"
        value={time}
        onChange={onTimeChange}
        segments={FLASH_TIMES.map((value) => ({ value, label: TIME_LABELS[value] }))}
      />
      <button type="button" onClick={go} className={primaryButtonClass}>
        {done ? 'Go again' : 'Go'}
      </button>
    </>
  );

  return (
    <>
      <section className={`${panelClass} text-center`} aria-label="Note to find">
        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
          <span>{startedAt === null ? 'Ready' : `${score} found`}</span>
          <span className="font-mono tabular-nums">{clock(timeLeft)}</span>
        </div>
        {playing ? (
          <p
            className="mt-1 mb-6 text-4xl font-semibold text-gray-900 dark:text-gray-100"
            aria-live="polite"
          >
            {noteName(current.pc)}
            <span className="ml-3 text-xl font-normal text-gray-600 dark:text-gray-400">
              on {stringName(current.stringIndex)}
            </span>
          </p>
        ) : (
          <p className="mt-1 mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">
            {done ? summary : 'Ready'}
          </p>
        )}
      </section>

      <GameNeck
        neck={neck}
        onFretSelect={selectFret}
        onStartOver={startOver}
        cover={!playing && <NeckCover>{startCard}</NeckCover>}
        status={game.mistakes === 0 ? 'No mistakes' : `${game.mistakes} wrong`}
      />
    </>
  );
}
