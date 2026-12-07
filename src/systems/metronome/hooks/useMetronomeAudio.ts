/**
 * Web Audio metronome with a lookahead scheduler
 *
 * A `setInterval` timer wakes every 25 ms and books every click due in the
 * next 100 ms against `audioContext.currentTime`, so timing comes from the
 * audio clock and stays steady when the main thread is busy. Settings are
 * read from a ref at each beat, so a tempo or subdivision change takes effect
 * on the next beat without a restart. The highlighted beat follows the audio
 * clock in a `requestAnimationFrame` loop.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RhythmPattern } from '@/shared/types/rhythm';
import { CLICK_SOUNDS } from '../constants';
import { clicksForBeat, type ClickKind } from '../utils/metronome';

const WAKE_INTERVAL_MS = 25;
const SCHEDULE_AHEAD_S = 0.1;
/** Gap between pressing Start and the first click */
const START_DELAY_S = 0.05;
const CLICK_LENGTH_S = 0.04;

interface PlaybackSettings {
  bpm: number;
  beatsPerBar: number;
  accentFirst: boolean;
  subdivision: RhythmPattern;
}

interface Run {
  context: AudioContext;
  /** Every click of this run goes through it, so Stop can silence clicks already booked */
  output: GainNode;
  nextBeatTime: number;
  nextBeat: number;
  /** Beats booked but not yet shown */
  queue: { beat: number; time: number }[];
  timer: number;
  frame: number;
}

function playClick(run: Run, time: number, kind: ClickKind) {
  const { frequency, volume } = CLICK_SOUNDS[kind];
  const oscillator = run.context.createOscillator();
  const gain = run.context.createGain();
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + CLICK_LENGTH_S);
  oscillator.connect(gain).connect(run.output);
  oscillator.start(time);
  oscillator.stop(time + CLICK_LENGTH_S);
}

export function useMetronomeAudio(settings: PlaybackSettings) {
  const settingsRef = useRef(settings);
  const contextRef = useRef<AudioContext | null>(null);
  const runRef = useRef<Run | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  /** Beat of the bar being heard, from 0; null while stopped */
  const [currentBeat, setCurrentBeat] = useState<number | null>(null);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const stop = useCallback(() => {
    const run = runRef.current;
    if (!run) return;
    runRef.current = null;
    window.clearInterval(run.timer);
    cancelAnimationFrame(run.frame);
    run.output.disconnect();
    setIsPlaying(false);
    setCurrentBeat(null);
  }, []);

  /** Must run inside a click or key press: browsers keep audio muted until a user gesture */
  const start = useCallback(async () => {
    if (runRef.current) return;
    let context = contextRef.current;
    try {
      context ??= contextRef.current = new AudioContext();
      if (context.state === 'suspended') await context.resume();
    } catch (error) {
      console.error('Failed to start audio:', error);
      return;
    }
    if (runRef.current) return;

    const output = context.createGain();
    output.connect(context.destination);
    const run: Run = {
      context,
      output,
      nextBeatTime: context.currentTime + START_DELAY_S,
      nextBeat: 0,
      queue: [],
      timer: 0,
      frame: 0,
    };

    const book = () => {
      while (run.nextBeatTime < context.currentTime + SCHEDULE_AHEAD_S) {
        const { bpm, beatsPerBar, accentFirst, subdivision } = settingsRef.current;
        const beat = run.nextBeat % beatsPerBar;
        const beatLength = 60 / bpm;
        for (const click of clicksForBeat(beat, accentFirst, subdivision)) {
          playClick(run, run.nextBeatTime + click.offset * beatLength, click.kind);
        }
        run.queue.push({ beat, time: run.nextBeatTime });
        run.nextBeatTime += beatLength;
        run.nextBeat = beat + 1;
      }
    };

    const draw = () => {
      let heard: number | undefined;
      while (run.queue.length > 0 && run.queue[0].time <= context.currentTime) {
        heard = run.queue.shift()!.beat;
      }
      if (heard !== undefined) setCurrentBeat(heard);
      run.frame = requestAnimationFrame(draw);
    };

    book();
    run.timer = window.setInterval(book, WAKE_INTERVAL_MS);
    run.frame = requestAnimationFrame(draw);
    runRef.current = run;
    setIsPlaying(true);
  }, []);

  useEffect(
    () => () => {
      stop();
      contextRef.current?.close().catch(() => {});
      contextRef.current = null;
    },
    [stop]
  );

  return { isPlaying, currentBeat, start, stop };
}
