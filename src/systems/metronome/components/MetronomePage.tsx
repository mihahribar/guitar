/**
 * Metronome page: tempo, beats per bar, accent, subdivision and a stop timer
 */

import type { CSSProperties } from 'react';
import Kbd from '@/shared/components/Kbd';
import SystemHelp from '@/shared/components/SystemHelp';
import ToggleSwitch from '@/shared/components/ToggleSwitch';
import { NotationDisplay } from '@/shared/components/notation/NotationDisplay';
import { METRONOME_CONSTANTS, METRONOME_HELP, SUBDIVISIONS } from '../constants';
import { useMetronome } from '../hooks/useMetronome';
import { useMetronomeKeyboard } from '../hooks/useMetronomeKeyboard';
import { formatTimer, tempoMarking } from '../utils/metronome';

const { MIN_BPM, MAX_BPM, MIN_BEATS, MAX_BEATS } = METRONOME_CONSTANTS;
const BEAT_OPTIONS = Array.from({ length: MAX_BEATS - MIN_BEATS + 1 }, (_, i) => MIN_BEATS + i);

const stepButton =
  'w-10 h-10 shrink-0 flex items-center justify-center rounded-lg border-2 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 cursor-pointer transition-colors hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 active:bg-blue-50 dark:active:bg-blue-900/30 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-gray-200 disabled:hover:text-gray-600 dark:disabled:hover:border-gray-600 dark:disabled:hover:text-gray-300';

/** Minus or plus drawn as strokes, so it sits exactly in the middle of its button */
function StepIcon({ plus }: { plus?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true">
      <path
        d={plus ? 'M3 8h10M8 3v10' : 'M3 8h10'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
const label = 'text-sm text-gray-700 dark:text-gray-300';
const numberInput =
  'w-14 px-2 py-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-center tabular-nums';

export default function MetronomePage() {
  const metronome = useMetronome();
  const {
    bpm,
    beatsPerBar,
    accentFirst,
    subdivision,
    timerEnabled,
    timerSeconds,
    isPlaying,
    currentBeat,
    timeLeft,
  } = metronome;

  useMetronomeKeyboard({
    onTogglePlay: metronome.togglePlay,
    onBpmChange: metronome.changeBpmBy,
    onTap: metronome.tap,
  });

  const timerMinutes = Math.floor(timerSeconds / 60);
  const timerRest = timerSeconds % 60;

  return (
    <div className="py-8 px-4">
      <div className="max-w-xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
            Metronome
          </h1>
        </header>

        <section
          aria-label="Tempo"
          className="rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-6"
        >
          {/* Beat lights; the accented first beat is larger */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3" aria-hidden="true">
            {BEAT_OPTIONS.slice(0, beatsPerBar).map((_, beat) => {
              const accented = accentFirst && beat === 0;
              const lit = currentBeat === beat;
              return (
                <span
                  key={beat}
                  className={`rounded-full transition-colors duration-75 ${
                    accented ? 'w-6 h-6' : 'w-5 h-5 mt-0.5'
                  } ${
                    lit
                      ? accented
                        ? 'bg-orange-500'
                        : 'bg-blue-500'
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                />
              );
            })}
          </div>

          <div className="text-center">
            <div className="text-6xl sm:text-7xl font-light tabular-nums text-gray-900 dark:text-gray-100">
              {bpm}
            </div>
            <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              BPM · <span className="italic">{tempoMarking(bpm)}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              className={stepButton}
              onClick={() => metronome.changeBpmBy(-1)}
              disabled={bpm <= MIN_BPM}
              aria-label="Slower by 1 BPM"
            >
              <StepIcon />
            </button>
            <input
              type="range"
              min={MIN_BPM}
              max={MAX_BPM}
              value={bpm}
              onChange={(event) => metronome.setBpm(Number(event.target.value))}
              className="tempo-slider flex-1 min-w-0"
              style={
                { '--fill': `${((bpm - MIN_BPM) / (MAX_BPM - MIN_BPM)) * 100}%` } as CSSProperties
              }
              aria-label="Tempo in beats per minute"
              aria-valuetext={`${bpm} BPM, ${tempoMarking(bpm)}`}
            />
            <button
              className={stepButton}
              onClick={() => metronome.changeBpmBy(1)}
              disabled={bpm >= MAX_BPM}
              aria-label="Faster by 1 BPM"
            >
              <StepIcon plus />
            </button>
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={metronome.togglePlay}
              className={`w-36 py-3 rounded-xl font-semibold text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
                isPlaying
                  ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                  : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
              }`}
            >
              {isPlaying ? 'Stop' : 'Start'}
            </button>
            <button
              onClick={metronome.tap}
              className="w-28 py-3 rounded-xl font-semibold cursor-pointer bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Tap tempo: tap in time to set the BPM"
            >
              Tap
            </button>
          </div>

          {timeLeft !== null && (
            <p className="text-center text-sm text-gray-600 dark:text-gray-300" aria-live="off">
              Stops in <span className="tabular-nums font-medium">{formatTimer(timeLeft)}</span>
            </p>
          )}
        </section>

        <section aria-label="Settings" className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className={`flex items-center gap-3 ${label}`}>
              Beats per bar
              <select
                value={beatsPerBar}
                onChange={(event) => metronome.setBeatsPerBar(Number(event.target.value))}
                className="px-2 py-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 cursor-pointer"
              >
                {BEAT_OPTIONS.map((beats) => (
                  <option key={beats} value={beats}>
                    {beats}
                  </option>
                ))}
              </select>
            </label>
            <ToggleSwitch
              label="Stress first beat"
              checked={accentFirst}
              onToggle={() => metronome.setAccentFirst(!accentFirst)}
              color="orange"
              ariaLabel="Stress the first beat of each bar"
            />
          </div>

          <fieldset>
            <legend className={`mb-2 ${label}`}>Subdivision</legend>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {SUBDIVISIONS.map((option) => {
                const selected = option.id === subdivision.id;
                return (
                  <button
                    key={option.id}
                    onClick={() => metronome.setSubdivision(option)}
                    aria-pressed={selected}
                    aria-label={option.name}
                    title={option.name}
                    className={`p-2 rounded-lg border-2 transition-all flex items-center justify-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      selected
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    {/* Same size as the rhythm page's pattern picker */}
                    <div className="w-12 h-12 text-gray-700 dark:text-gray-300">
                      <NotationDisplay pattern={option} />
                    </div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-4">
            <ToggleSwitch
              label="Timer"
              checked={timerEnabled}
              onToggle={() => metronome.setTimerEnabled(!timerEnabled)}
              color="blue"
              ariaLabel="Stop the metronome after a set time"
            >
              <span className="flex items-center gap-1 text-sm text-gray-700 dark:text-gray-300">
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={timerMinutes}
                  onChange={(event) =>
                    metronome.setTimerSeconds(Number(event.target.value) * 60 + timerRest)
                  }
                  className={numberInput}
                  aria-label="Timer minutes"
                />
                :
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={String(timerRest).padStart(2, '0')}
                  onChange={(event) =>
                    metronome.setTimerSeconds(
                      timerMinutes * 60 + Math.min(59, Number(event.target.value))
                    )
                  }
                  className={numberInput}
                  aria-label="Timer seconds"
                />
              </span>
            </ToggleSwitch>
          </div>
        </section>

        <p className="mt-8 text-center text-xs text-gray-500 dark:text-gray-400">
          <Kbd>Space</Kbd> start or stop · <Kbd>↑</Kbd> <Kbd>↓</Kbd> tempo (<Kbd>⇧</Kbd> by 10) ·{' '}
          <Kbd>T</Kbd> tap
        </p>

        <SystemHelp content={METRONOME_HELP} />
      </div>
    </div>
  );
}
