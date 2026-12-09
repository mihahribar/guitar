/**
 * Main orchestration hook for the rhythm game
 *
 * Combines beat cycling, audio playback, and pattern management
 * into a single unified interface.
 */

import { useState, useCallback, useMemo, useRef, useReducer } from 'react';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import type { RhythmPattern, UseRhythmGameReturn, PanelIndex, BeatIndex } from '../types';
import { ALL_PATTERNS, METRONOME_CONSTANTS } from '../constants';
import { useClickScheduler, type ClickSound } from '@/shared/hooks/useClickScheduler';
import {
  getRandomPattern,
  getRandomPatternExcept,
  randomPoolReducer,
  rhythmClicksForBeat,
  stepRandomChange,
} from '../utils/rhythmUtils';
import { decodeRhythm, encodeRhythm } from '../utils/urlState';

/** The metronome click is percussive, the note click smoother */
const CLICK_SOUNDS: Record<'beat' | 'note', ClickSound> = {
  beat: {
    frequency: METRONOME_CONSTANTS.METRONOME_CLICK_FREQUENCY,
    volume: METRONOME_CONSTANTS.METRONOME_CLICK_VOLUME,
    length: METRONOME_CONSTANTS.METRONOME_CLICK_DURATION,
    wave: 'triangle',
    fadeTo: 0.01,
  },
  note: {
    frequency: METRONOME_CONSTANTS.NOTE_CLICK_FREQUENCY,
    volume: METRONOME_CONSTANTS.NOTE_CLICK_VOLUME,
    length: METRONOME_CONSTANTS.NOTE_CLICK_DURATION,
    wave: 'sine',
    fadeTo: 0.01,
  },
};

/**
 * Main hook for the rhythm game feature
 *
 * Manages:
 * - Panel patterns (4 patterns, one per beat)
 * - Beat cycling synchronized with BPM
 * - Audio playback for subdivisions
 * - Random change mode
 * - Own BPM state (independent of site metronome)
 */
export const useRhythmGame = (): UseRhythmGameReturn => {
  // Settings from a shared link, or the defaults
  const [initial] = useState(() => decodeRhythm(new URLSearchParams(window.location.search)));

  // Own BPM state (independent of site-wide metronome)
  const [bpm, setBpmState] = useState<number>(initial.bpm);

  // Panel patterns state
  const [panels, setPanels] = useState(initial.panels);

  // Game mode states
  const [randomChangeMode, setRandomChangeModeState] = useState(initial.randomChangeMode);
  const [playAudio, setPlayAudioState] = useState(initial.playAudio);
  const [playMetronome, setPlayMetronomeState] = useState(initial.playMetronome);

  // Patterns Randomize and Random Change pick from, every pattern unless a link says otherwise
  const [randomPool, updateRandomPool] = useReducer(randomPoolReducer, initial.randomPool);

  useUrlSync(
    useMemo(
      () => encodeRhythm({ bpm, panels, randomChangeMode, playAudio, playMetronome, randomPool }),
      [bpm, panels, randomChangeMode, playAudio, playMetronome, randomPool]
    )
  );
  const poolPatterns = useMemo(
    () => ALL_PATTERNS.filter((pattern) => randomPool.includes(pattern.id)),
    [randomPool]
  );

  // Panels swapped by random change that have not been played yet
  const [changedPanels, setChangedPanels] = useState<PanelIndex[]>([]);
  // Panel picked for the next bar, waiting for its swap beat
  const pendingChangeRef = useRef<PanelIndex | null>(null);

  /**
   * Handle each beat - in random change mode, swap one panel per bar, two beats
   * before it plays, so the player has time to read it
   */
  const handleBeat = useCallback(
    (beat: BeatIndex) => {
      // A swapped panel stops flashing once it is being played
      setChangedPanels((prev) => prev.filter((panel) => panel !== beat));

      if (!randomChangeMode) return;

      const { pending, swap: target } = stepRandomChange(beat, pendingChangeRef.current);
      pendingChangeRef.current = pending;
      if (target === null) return;

      // Nothing to swap to when the pool holds only the pattern already there
      const next = getRandomPatternExcept(panels[target], poolPatterns);
      if (!next) return;

      setPanels((prev) => {
        const updated = [...prev] as [RhythmPattern, RhythmPattern, RhythmPattern, RhythmPattern];
        updated[target] = next;
        return updated;
      });
      setChangedPanels((prev) => [...prev, target]);
    },
    [randomChangeMode, panels, poolPatterns]
  );

  // The swap waits a beat after Start, as the player reads the panels
  const skipNextBeatRef = useRef(false);

  // Clicks booked ahead on the audio clock; settings are read as each beat is booked
  const {
    isPlaying,
    currentBeat,
    start: startClicks,
    stop: stopClicks,
  } = useClickScheduler(
    (previous) => {
      const beat = previous === null ? 0 : (previous + 1) % panels.length;
      return {
        beat,
        length: 60 / bpm,
        clicks: rhythmClicksForBeat(panels[beat], playAudio, playMetronome).map(
          ({ offset, kind }) => ({ offset, sound: CLICK_SOUNDS[kind] })
        ),
      };
    },
    (beat) => {
      if (skipNextBeatRef.current) {
        skipNextBeatRef.current = false;
        return;
      }
      handleBeat(beat as BeatIndex);
    }
  );

  /**
   * Start the rhythm game; must run inside a click or key press, or the audio stays muted
   */
  const start = useCallback(async () => {
    skipNextBeatRef.current = true;
    await startClicks();
  }, [startClicks]);

  /**
   * Stop the rhythm game
   */
  const stop = useCallback(() => {
    stopClicks();
    pendingChangeRef.current = null;
    setChangedPanels([]);
  }, [stopClicks]);

  /**
   * Toggle play/pause
   */
  const togglePlay = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
  }, [isPlaying, start, stop]);

  /**
   * Set pattern for a specific panel
   */
  const setPattern = useCallback((panelIndex: PanelIndex, pattern: RhythmPattern) => {
    setPanels((prev) => {
      const updated = [...prev] as [RhythmPattern, RhythmPattern, RhythmPattern, RhythmPattern];
      updated[panelIndex] = pattern;
      return updated;
    });
  }, []);

  /**
   * Randomize all panel patterns
   */
  const randomizeAll = useCallback(() => {
    // An empty pool leaves the panels as they are
    if (poolPatterns.length === 0) return;

    setPanels([
      getRandomPattern(poolPatterns),
      getRandomPattern(poolPatterns),
      getRandomPattern(poolPatterns),
      getRandomPattern(poolPatterns),
    ]);
  }, [poolPatterns]);

  /**
   * Set random change mode
   */
  const setRandomChangeMode = useCallback((enabled: boolean) => {
    setRandomChangeModeState(enabled);
  }, []);

  /**
   * Set audio playback enabled
   */
  const setPlayAudio = useCallback((enabled: boolean) => {
    setPlayAudioState(enabled);
  }, []);

  /**
   * Set metronome playback enabled
   */
  const setPlayMetronome = useCallback((enabled: boolean) => {
    setPlayMetronomeState(enabled);
  }, []);

  /**
   * Set BPM with validation
   */
  const setBpm = useCallback((newBpm: number) => {
    const clampedBpm = Math.max(
      METRONOME_CONSTANTS.MIN_BPM,
      Math.min(METRONOME_CONSTANTS.MAX_BPM, newBpm)
    );
    setBpmState(clampedBpm);
  }, []);

  // Memoized return value
  return useMemo(
    () => ({
      // State
      panels,
      changedPanels,
      isPlaying,
      currentBeat: currentBeat as BeatIndex | null,
      randomChangeMode,
      playAudio,
      playMetronome,
      randomPool,
      bpm,
      // Actions
      start,
      stop,
      togglePlay,
      setPattern,
      randomizeAll,
      setRandomChangeMode,
      updateRandomPool,
      setPlayAudio,
      setPlayMetronome,
      setBpm,
    }),
    [
      panels,
      changedPanels,
      isPlaying,
      currentBeat,
      randomChangeMode,
      playAudio,
      playMetronome,
      randomPool,
      bpm,
      start,
      stop,
      togglePlay,
      setPattern,
      randomizeAll,
      setRandomChangeMode,
      updateRandomPool,
      setPlayAudio,
      setPlayMetronome,
      setBpm,
    ]
  );
};
