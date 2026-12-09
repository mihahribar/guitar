/**
 * Metronome page state: settings from the link, playback, tap tempo and the timer
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { METRONOME_CONSTANTS } from '../constants';
import { clampBpm } from '@/shared/utils/tempo';
import { recordTap, tapTempo } from '../utils/metronome';
import { decodeMetronome, encodeMetronome, type MetronomeSettings } from '../utils/urlState';
import { useMetronomeAudio } from './useMetronomeAudio';

const TIMER_TICK_MS = 200;

export function useMetronome() {
  const [settings, setSettings] = useState<MetronomeSettings>(() =>
    decodeMetronome(new URLSearchParams(window.location.search))
  );
  useUrlSync(useMemo(() => encodeMetronome(settings), [settings]));

  const { bpm, beatsPerBar, accentFirst, subdivision, timerEnabled, timerSeconds } = settings;
  const playback = useMemo(
    () => ({ bpm, beatsPerBar, accentFirst, subdivision }),
    [bpm, beatsPerBar, accentFirst, subdivision]
  );
  const { isPlaying, currentBeat, start, stop } = useMetronomeAudio(playback);

  const update = useCallback(
    (change: Partial<MetronomeSettings>) => setSettings((current) => ({ ...current, ...change })),
    []
  );
  const setBpm = useCallback((value: number) => update({ bpm: clampBpm(value) }), [update]);
  const changeBpmBy = useCallback(
    (delta: number) =>
      setSettings((current) => ({ ...current, bpm: clampBpm(current.bpm + delta) })),
    []
  );

  const tapsRef = useRef<number[]>([]);
  const tap = useCallback(() => {
    tapsRef.current = recordTap(tapsRef.current, performance.now());
    const tapped = tapTempo(tapsRef.current);
    if (tapped !== undefined) update({ bpm: tapped });
  }, [update]);

  // Seconds left on the timer while it runs; null while stopped or with the timer off
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!isPlaying || !timerEnabled) return;
    const endsAt = performance.now() + timerSeconds * 1000;
    const tick = () => {
      const left = (endsAt - performance.now()) / 1000;
      setTimeLeft(Math.max(0, left));
      if (left <= 0) stop();
    };
    tick();
    const id = window.setInterval(tick, TIMER_TICK_MS);
    return () => {
      window.clearInterval(id);
      setTimeLeft(null);
    };
  }, [isPlaying, timerEnabled, timerSeconds, stop]);

  const togglePlay = useCallback(() => {
    if (isPlaying) stop();
    else void start();
  }, [isPlaying, start, stop]);

  const setTimerSeconds = useCallback(
    (seconds: number) =>
      update({
        timerSeconds: Math.min(
          METRONOME_CONSTANTS.MAX_TIMER_SECONDS,
          Math.max(1, Math.round(seconds))
        ),
      }),
    [update]
  );

  return {
    ...settings,
    isPlaying,
    currentBeat,
    timeLeft,
    togglePlay,
    setBpm,
    changeBpmBy,
    tap,
    setBeatsPerBar: useCallback((value: number) => update({ beatsPerBar: value }), [update]),
    setAccentFirst: useCallback((value: boolean) => update({ accentFirst: value }), [update]),
    setSubdivision: useCallback(
      (value: MetronomeSettings['subdivision']) => update({ subdivision: value }),
      [update]
    ),
    setTimerEnabled: useCallback((value: boolean) => update({ timerEnabled: value }), [update]),
    setTimerSeconds,
  };
}
