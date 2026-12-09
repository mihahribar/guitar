/**
 * Web Audio clicks booked ahead on the audio clock, shared by the metronome
 * and the rhythm page
 *
 * A `setInterval` timer wakes every 25 ms and books every beat due in the next
 * 100 ms against `audioContext.currentTime`, so timing comes from the audio
 * clock and stays steady when the main thread is busy. The page says what each
 * beat holds when it is booked, so a setting change takes effect on the next
 * beat without a restart. The beat being heard follows the audio clock in a
 * `requestAnimationFrame` loop.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

const WAKE_INTERVAL_MS = 25;
const SCHEDULE_AHEAD_S = 0.1;
/** Gap between pressing Start and the first click */
const START_DELAY_S = 0.05;

export interface ClickSound {
  frequency: number;
  volume: number;
  /** Seconds */
  length: number;
  wave?: OscillatorType;
  /** Level the click fades to over its length */
  fadeTo?: number;
}

interface ScheduledClick {
  /** Start of the click as a fraction of the beat, 0 is on the beat */
  offset: number;
  sound: ClickSound;
}

export interface ScheduledBeat {
  /** The beat's number, as the page shows it */
  beat: number;
  /** Seconds */
  length: number;
  clicks: readonly ScheduledClick[];
}

interface Run {
  context: AudioContext;
  /** Every click of this run goes through it, so Stop can silence clicks already booked */
  output: GainNode;
  nextBeatTime: number;
  /** The beat booked last, or null before the first */
  lastBeat: number | null;
  /** Beats booked but not yet heard */
  queue: { beat: number; time: number }[];
  timer: number;
  frame: number;
}

/**
 * The audio-clock time the speakers are playing now. `currentTime` is the
 * time the browser is computing, which runs ahead of the speakers by the
 * output latency: a few ms on built-in speakers, 100 ms or more over
 * Bluetooth. Drawing a beat at `currentTime` shows it before it sounds.
 */
function heardTime(context: AudioContext): number {
  const stamp = context.getOutputTimestamp?.();
  // Both are 0 until the first block reaches the speakers
  if (stamp?.contextTime && stamp.performanceTime) {
    // The stamp is from the last block played, so add the time since it
    const heard = stamp.contextTime + (performance.now() - stamp.performanceTime) / 1000;
    return Math.min(heard, context.currentTime);
  }
  return context.currentTime - (context.baseLatency ?? 0) - (context.outputLatency ?? 0);
}

function playClick(run: Run, time: number, sound: ClickSound) {
  const oscillator = run.context.createOscillator();
  const gain = run.context.createGain();
  oscillator.frequency.value = sound.frequency;
  oscillator.type = sound.wave ?? 'sine';
  gain.gain.setValueAtTime(sound.volume, time);
  gain.gain.exponentialRampToValueAtTime(sound.fadeTo ?? 0.001, time + sound.length);
  oscillator.connect(gain).connect(run.output);
  oscillator.start(time);
  oscillator.stop(time + sound.length);
}

/**
 * @param nextBeat What the beat after `previous` holds; `previous` is null for
 *   the first beat of a run. Read when the beat is booked, up to 100 ms early.
 * @param onBeat Called as each beat is heard, before the page shows it
 */
export function useClickScheduler(
  nextBeat: (previous: number | null) => ScheduledBeat,
  onBeat?: (beat: number) => void
) {
  const nextBeatRef = useRef(nextBeat);
  const onBeatRef = useRef(onBeat);
  const contextRef = useRef<AudioContext | null>(null);
  const runRef = useRef<Run | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  /** The beat being heard; null while stopped */
  const [currentBeat, setCurrentBeat] = useState<number | null>(null);

  useEffect(() => {
    nextBeatRef.current = nextBeat;
    onBeatRef.current = onBeat;
  });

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
      lastBeat: null,
      queue: [],
      timer: 0,
      frame: 0,
    };

    const book = () => {
      while (run.nextBeatTime < context.currentTime + SCHEDULE_AHEAD_S) {
        const { beat, length, clicks } = nextBeatRef.current(run.lastBeat);
        for (const click of clicks) {
          playClick(run, run.nextBeatTime + click.offset * length, click.sound);
        }
        run.queue.push({ beat, time: run.nextBeatTime });
        run.nextBeatTime += length;
        run.lastBeat = beat;
      }
    };

    const draw = () => {
      const now = heardTime(context);
      let heard: number | undefined;
      while (run.queue.length > 0 && run.queue[0].time <= now) {
        heard = run.queue.shift()!.beat;
        onBeatRef.current?.(heard);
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
