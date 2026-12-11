/**
 * The rhythm page laid out like a sheet of music: the time signature left of
 * the bar and the tempo mark right of it, each opening a picker; under the bar
 * one row with Start, Randomize, the switches as icons and the info button.
 */

import React, { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useDismiss } from '@/shared/hooks/dismiss';
import { MAX_BPM, MIN_BPM, tempoMarking } from '@/shared/utils/tempo';
import { RHYTHM_GAME_CONSTANTS } from '../constants';
import { InfoButton, InfoOverlay } from '@/shared/components/InfoOverlay';
import { useInfoOverlay } from '@/shared/hooks/infoOverlay';
import {
  BpmInput,
  RandomizeButton,
  RhythmInfo,
  RhythmSwitches,
  StartButton,
  type RhythmControlsProps,
} from './RhythmControls';

interface LayoutProps {
  /** The panels */
  grid: ReactNode;
  /** Count-in beat from 1, or null */
  countIn: number | null;
  controls: RhythmControlsProps;
}

interface PickerProps {
  controls: RhythmControlsProps;
}

const { MIN_BEATS, MAX_BEATS } = RHYTHM_GAME_CONSTANTS;
const BEAT_COUNTS = Array.from({ length: MAX_BEATS - MIN_BEATS + 1 }, (_, i) => MIN_BEATS + i);

const INK = 'text-gray-900 dark:text-gray-100';
const MUTED = 'text-gray-500 dark:text-gray-400';

const STEP_BUTTON_CLASSES = `
  w-8 h-8 rounded-full flex items-center justify-center shrink-0
  text-lg leading-none font-medium
  bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200
  hover:bg-gray-200 dark:hover:bg-gray-600
  disabled:opacity-40 disabled:pointer-events-none
  transition-colors duration-200
  focus:outline-none focus:ring-2 focus:ring-blue-500
`;

/** A beat count over a 4, drawn as a time signature */
const TimeSignatureGlyph: React.FC<{ beats: number; size?: string }> = ({
  beats,
  size = 'text-2xl',
}) => (
  <span
    className={`flex flex-col items-center font-serif font-bold leading-[0.9] tabular-nums ${size} ${INK}`}
    aria-hidden="true"
  >
    <span>{beats}</span>
    <span>4</span>
  </span>
);

/** The chevron that marks a button opening a picker */
const Chevron: React.FC = () => (
  <svg
    aria-hidden="true"
    className={`w-3.5 h-3.5 ${MUTED}`}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
  </svg>
);

/** A button that opens a panel under it; Escape or a press outside closes it */
const Popover: React.FC<{
  label: string;
  trigger: ReactNode;
  align: 'left' | 'right';
  children: (close: () => void) => ReactNode;
}> = ({ label, trigger, align, children }) => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Stable across renders, so useDismiss does not re-subscribe on each one
  const [refs] = useState(() => [buttonRef, panelRef]);
  const [close] = useState(() => () => setOpen(false));
  useDismiss(open, refs, close);
  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={label}
        className={`
          flex items-center gap-2 rounded-lg px-2 py-1
          transition-colors duration-150
          focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
          ${open ? 'bg-gray-100 dark:bg-gray-800' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}
        `}
      >
        {trigger}
        <Chevron />
      </button>
      {open && (
        <div
          ref={panelRef}
          className={`
            absolute top-full mt-2 z-30 ${align === 'left' ? 'left-0' : 'right-0'}
            rounded-xl bg-white dark:bg-gray-800 p-3 shadow-xl
            ring-1 ring-gray-900/10 dark:ring-white/10
          `}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
};

/** The time signature; it opens every bar length to pick from */
const BeatsPicker: React.FC<PickerProps> = ({ controls }) => (
  <Popover
    label={`${controls.beatCount} beats in the bar, change`}
    align="left"
    trigger={<TimeSignatureGlyph beats={controls.beatCount} />}
  >
    {(close) => (
      <div className="w-56">
        <span className={`block mb-2 text-xs ${MUTED}`}>Beats in the bar</span>
        <div className="grid grid-cols-4 gap-1.5">
          {BEAT_COUNTS.map((count) => {
            const selected = count === controls.beatCount;
            return (
              <button
                key={count}
                type="button"
                onClick={() => {
                  // The hook adds or removes beats at the end of the bar
                  if (!selected) controls.onChangeBeatCount(count - controls.beatCount);
                  close();
                }}
                aria-pressed={selected}
                aria-label={`${count} beats`}
                className={`
                  h-14 rounded-lg flex items-center justify-center
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                  ${
                    selected
                      ? 'bg-blue-50 ring-2 ring-blue-500 dark:bg-blue-900/40'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  }
                `}
              >
                <TimeSignatureGlyph beats={count} size="text-xl" />
              </button>
            );
          })}
        </div>
      </div>
    )}
  </Popover>
);

/** The tempo mark, ♩ = 120; it opens the tempo with − and + and a slider */
const TempoPicker: React.FC<PickerProps> = ({ controls }) => {
  const { bpm, onSetBpm } = controls;
  return (
    <Popover
      label={`Tempo ${bpm} BPM, change`}
      align="right"
      trigger={
        <span className="flex flex-col items-end">
          <span className="flex items-baseline gap-1">
            <span className={`font-serif text-xl ${INK}`} aria-hidden="true">
              ♩ =
            </span>
            <span className={`font-serif font-bold text-xl tabular-nums ${INK}`}>{bpm}</span>
          </span>
          <span className={`font-serif italic text-xs ${MUTED}`}>{tempoMarking(bpm)}</span>
        </span>
      }
    >
      {() => (
        <div className="w-64 space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => onSetBpm(bpm - 1)}
              disabled={bpm <= MIN_BPM}
              className={STEP_BUTTON_CLASSES}
              aria-label="Slower by 1 BPM"
            >
              −
            </button>
            <span className="flex flex-col items-center">
              <BpmInput
                bpm={bpm}
                onSetBpm={onSetBpm}
                className="w-20 text-center text-4xl font-light"
              />
              <span className={`text-xs ${MUTED}`}>
                BPM · <span className="italic">{tempoMarking(bpm)}</span>
              </span>
            </span>
            <button
              type="button"
              onClick={() => onSetBpm(bpm + 1)}
              disabled={bpm >= MAX_BPM}
              className={STEP_BUTTON_CLASSES}
              aria-label="Faster by 1 BPM"
            >
              +
            </button>
          </div>
          {/* The metronome page's slider */}
          <input
            type="range"
            min={MIN_BPM}
            max={MAX_BPM}
            value={bpm}
            onChange={(event) => onSetBpm(Number(event.target.value))}
            className="tempo-slider w-full"
            style={
              { '--fill': `${((bpm - MIN_BPM) / (MAX_BPM - MIN_BPM)) * 100}%` } as CSSProperties
            }
            aria-label="Tempo in beats per minute"
            aria-valuetext={`${bpm} BPM, ${tempoMarking(bpm)}`}
          />
        </div>
      )}
    </Popover>
  );
};

/** The ⓘ button, whose overlay names every button and switch above the controls row */
const InfoCorner: React.FC<PickerProps> = ({ controls }) => {
  const { open, toggle, buttonRef, overlayRef, id } = useInfoOverlay();
  return (
    <>
      <InfoButton open={open} onToggle={toggle} controls={id} ref={buttonRef} />
      <InfoOverlay open={open} id={id} ref={overlayRef}>
        <RhythmInfo {...controls} />
      </InfoOverlay>
    </>
  );
};

/** The count-in beats while Start counts in, else empty. One line high either way */
const CountIn: React.FC<{ countIn: number | null; beatCount: number }> = ({
  countIn,
  beatCount,
}) => (
  <div className={`h-7 flex items-center justify-center text-sm ${MUTED}`}>
    {countIn !== null && (
      <p className="flex items-center gap-1.5 sm:gap-3">
        <span>Count in</span>
        {Array.from({ length: beatCount }, (_, index) => index + 1).map((beat) => (
          <span
            key={beat}
            className={`
              w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center font-semibold tabular-nums
              ${
                beat === countIn
                  ? 'bg-blue-600 text-white'
                  : beat < countIn
                    ? INK
                    : 'text-gray-400 dark:text-gray-600'
              }
            `}
          >
            {beat}
          </span>
        ))}
      </p>
    )}
  </div>
);

/** The panels with the time signature and tempo mark above them, and the controls below */
export const RhythmLayout: React.FC<LayoutProps> = ({ grid, countIn, controls }) => (
  <div className="space-y-5">
    <div className="flex items-end justify-between gap-3">
      <BeatsPicker controls={controls} />
      <div className="hidden sm:block flex-1">
        <CountIn countIn={countIn} beatCount={controls.beatCount} />
      </div>
      <TempoPicker controls={controls} />
    </div>
    <div className="sm:hidden">
      <CountIn countIn={countIn} beatCount={controls.beatCount} />
    </div>

    <section aria-label="Rhythm grid">{grid}</section>

    {/* Start takes the room the rest leave; the overlay opens above this row */}
    <div className="relative flex items-center gap-2">
      <StartButton
        isPlaying={controls.isPlaying}
        onTogglePlay={controls.onTogglePlay}
        className="flex-1 py-3 text-lg"
      />
      <RandomizeButton {...controls} />
      <RhythmSwitches {...controls} />
      <InfoCorner controls={controls} />
    </div>

    <p className={`text-center text-xs ${MUTED}`}>
      Click a panel to change its pattern, the time signature to change the beats, and ♩ = to change
      the tempo.
    </p>
  </div>
);
