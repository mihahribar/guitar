/**
 * Metronome page: tempo, beats per bar, accent, subdivision and a stop timer
 */

import type { CSSProperties } from 'react';
import { InfoButton, InfoOverlay } from '@/shared/components/InfoOverlay';
import { useInfoOverlay } from '@/shared/hooks/infoOverlay';
import { Panel } from '@/shared/components/PageLayout';
import InfoDetails from '@/shared/components/InfoDetails';
import ShortcutList, { type ShortcutGroup } from '@/shared/components/ShortcutList';
import { toolbarButtonClass, toolbarStateClass } from '@/shared/components/voicing/styles';
import { MAX_BPM, MIN_BPM } from '@/shared/utils/tempo';
import { NotationDisplay } from '@/shared/components/notation/NotationDisplay';
import { METRONOME_CONSTANTS, SUBDIVISIONS } from '../constants';
import { useMetronome } from '../hooks/useMetronome';
import { useTempoKeyboard } from '@/shared/hooks/useTempoKeyboard';
import { formatTimer } from '../utils/metronome';
import { tempoMarking } from '@/shared/utils/tempo';

const { MIN_BEATS, MAX_BEATS } = METRONOME_CONSTANTS;
const SHORTCUTS: readonly ShortcutGroup[] = [
  {
    label: 'Playback',
    shortcuts: [
      { keys: ['Space'], action: 'start or stop' },
      { keys: ['T'], action: 'tap the tempo' },
    ],
  },
  {
    label: 'Tempo',
    shortcuts: [
      { keys: ['↑', '↓'], action: 'by 1 BPM' },
      { keys: ['⇧↑', '⇧↓'], action: 'by 10 BPM' },
    ],
  },
];

const BEATS = Array.from({ length: MAX_BEATS }, (_, i) => i);

const stepButton =
  'w-10 h-10 shrink-0 flex items-center justify-center rounded-lg border-2 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 cursor-pointer transition-colors hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 active:bg-blue-50 dark:active:bg-blue-900/30 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-gray-200 disabled:hover:text-gray-600 dark:disabled:hover:border-gray-600 dark:disabled:hover:text-gray-300';

/** The quieter − and + either side of the beat lights */
const beatStepButton =
  'w-8 h-8 shrink-0 flex items-center justify-center rounded-lg text-gray-600 dark:text-gray-300 cursor-pointer transition-colors hover:bg-gray-900/5 dark:hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-40 disabled:cursor-not-allowed';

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

/** Digits inside the timer control: no box of their own, the browser's spin arrows kept */
const timerInput =
  'w-10 bg-transparent text-center tabular-nums text-sm focus:outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-blue-500';

/** The on step of a toolbar button, worn by the whole timer control while it is on */
const raisedStep =
  'bg-white text-gray-900 shadow-sm ring-1 ring-gray-900/10 dark:bg-gray-600 dark:text-white dark:shadow-none dark:ring-white/10';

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

  useTempoKeyboard({
    onTogglePlay: metronome.togglePlay,
    onBpmChange: metronome.changeBpmBy,
    letter: 't',
    onLetter: metronome.tap,
  });

  const {
    open: infoOpen,
    toggle: toggleInfo,
    buttonRef: infoButtonRef,
    overlayRef: infoOverlayRef,
    id: infoId,
  } = useInfoOverlay();
  const timerMinutes = Math.floor(timerSeconds / 60);
  const timerRest = timerSeconds % 60;

  return (
    <div className="py-8 px-4">
      <div className="max-w-xl mx-auto">
        <Panel label="Tempo">
          {/* Beat lights, which also set the bar: − and + change its length, and the
              first light turns the stress on and off. The stressed first beat is larger. */}
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                className={beatStepButton}
                onClick={() => metronome.setBeatsPerBar(beatsPerBar - 1)}
                disabled={beatsPerBar <= MIN_BEATS}
                aria-label="One beat fewer"
              >
                <StepIcon />
              </button>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                {BEATS.slice(0, beatsPerBar).map((beat) => {
                  const accented = accentFirst && beat === 0;
                  const lit = currentBeat === beat;
                  const light = `block rounded-full transition-colors duration-75 ${
                    accented ? 'w-6 h-6' : 'w-5 h-5'
                  } ${
                    lit
                      ? accented
                        ? 'bg-orange-500'
                        : 'bg-blue-500'
                      : accented
                        ? 'bg-gray-200 dark:bg-gray-700 ring-2 ring-orange-500/70'
                        : 'bg-gray-200 dark:bg-gray-700'
                  }`;
                  if (beat > 0) return <span key={beat} className={light} aria-hidden="true" />;
                  return (
                    <button
                      key={beat}
                      type="button"
                      onClick={() => metronome.setAccentFirst(!accentFirst)}
                      aria-pressed={accentFirst}
                      aria-label="Stress the first beat of each bar"
                      title={accentFirst ? 'First beat stressed' : 'Stress the first beat'}
                      className="-m-1 p-1 rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <span className={light} />
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className={beatStepButton}
                onClick={() => metronome.setBeatsPerBar(beatsPerBar + 1)}
                disabled={beatsPerBar >= MAX_BEATS}
                aria-label="One beat more"
              >
                <StepIcon plus />
              </button>
            </div>
            <p className="text-center text-xs text-gray-500 dark:text-gray-400">
              {beatsPerBar} {beatsPerBar === 1 ? 'beat' : 'beats'} a bar ·{' '}
              {accentFirst ? 'first stressed' : 'all even'}
            </p>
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
              type="button"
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
              type="button"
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
              type="button"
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
              type="button"
              onClick={metronome.tap}
              className="w-28 py-3 rounded-xl font-semibold cursor-pointer bg-white dark:bg-gray-900 ring-1 ring-inset ring-gray-900/15 dark:ring-white/10 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Tap tempo: tap in time to set the BPM"
            >
              Tap
            </button>
          </div>

          {/* The timer is one control: the on/off button, and the time beside it while on.
              The info button sits at the end of its row, with the overlay above the row. */}
          <div className="relative flex justify-center">
            <div
              className={`inline-flex h-8 items-center rounded-lg text-sm transition-colors ${
                timerEnabled ? raisedStep : ''
              }`}
            >
              <button
                type="button"
                onClick={() => metronome.setTimerEnabled(!timerEnabled)}
                className={`${toolbarButtonClass} ${
                  timerEnabled
                    ? 'hover:bg-gray-900/5 dark:hover:bg-white/10'
                    : toolbarStateClass(false)
                }`}
                aria-pressed={timerEnabled}
                aria-label="Stop the metronome after a set time"
              >
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                    timerEnabled
                      ? 'bg-blue-600 dark:bg-blue-500'
                      : 'ring-[1.5px] ring-inset ring-current opacity-60'
                  }`}
                  aria-hidden="true"
                />
                Timer
              </button>
              {timerEnabled && (
                <span className="flex items-center border-l border-gray-900/10 dark:border-white/10 pl-1.5 pr-2">
                  <input
                    type="number"
                    min={0}
                    max={99}
                    value={timerMinutes}
                    onChange={(event) =>
                      metronome.setTimerSeconds(Number(event.target.value) * 60 + timerRest)
                    }
                    className={timerInput}
                    aria-label="Timer minutes"
                  />
                  <span className="text-gray-500 dark:text-gray-400">:</span>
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
                    className={timerInput}
                    aria-label="Timer seconds"
                  />
                </span>
              )}
            </div>
            <InfoButton
              open={infoOpen}
              onToggle={toggleInfo}
              controls={infoId}
              ref={infoButtonRef}
              className="absolute right-0 top-0"
            />
            <InfoOverlay open={infoOpen} id={infoId} ref={infoOverlayRef}>
              <InfoDetails
                controlsTitle="Controls"
                controls={[
                  {
                    name: 'First light',
                    on: accentFirst,
                    text: 'Tap it to stress the first beat of each bar.',
                  },
                  {
                    name: '− and +',
                    mark: <StepIcon plus />,
                    text: 'Change the number of beats in a bar.',
                  },
                  { name: 'Tap', text: 'Tap along to set the tempo.' },
                  { name: 'Timer', on: timerEnabled, text: 'Stops the click after a set time.' },
                ]}
              />
              <ShortcutList groups={SHORTCUTS} />
            </InfoOverlay>
          </div>

          {timeLeft !== null && (
            <p className="text-center text-sm text-gray-600 dark:text-gray-300" aria-live="off">
              Stops in <span className="tabular-nums font-medium">{formatTimer(timeLeft)}</span>
            </p>
          )}
        </Panel>

        <fieldset className="mt-6">
          <legend className={`mb-2 ${label}`}>
            Subdivision{' '}
            <span className="text-gray-500 dark:text-gray-400">· {subdivision.name}</span>
          </legend>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {SUBDIVISIONS.map((option) => {
              const selected = option.id === subdivision.id;
              return (
                <button
                  type="button"
                  key={option.id}
                  onClick={() => metronome.setSubdivision(option)}
                  aria-pressed={selected}
                  aria-label={option.name}
                  title={option.name}
                  className={`p-1 rounded-lg border-2 transition-colors flex items-center justify-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    selected
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <div className="w-14 h-14 text-gray-700 dark:text-gray-300">
                    <NotationDisplay pattern={option} />
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
