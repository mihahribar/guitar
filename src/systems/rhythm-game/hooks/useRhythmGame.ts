/**
 * Main orchestration hook for the rhythm game
 *
 * Combines beat cycling, audio playback, and pattern management
 * into a single unified interface.
 */

import { useState, useCallback, useMemo, useRef, useReducer } from 'react';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { clampBpm } from '@/shared/utils/tempo';
import type { RhythmPattern, UseRhythmGameReturn, PanelIndex, BeatIndex } from '../types';
import { ALL_PATTERNS, RHYTHM_CLICKS } from '../constants';
import { useClickScheduler, type ClickSound } from '@/shared/hooks/useClickScheduler';
import {
  getRandomPattern,
  getNextBeat,
  getRandomPatternExcept,
  randomPoolReducer,
  resizePanels,
  rhythmClicksForBeat,
  stepRandomChange,
} from '../utils/rhythmUtils';
import { decodeRhythm, encodeRhythm } from '../utils/urlState';

/** The metronome click is percussive, the note click smoother */
const CLICK_SOUNDS: Record<'beat' | 'note', ClickSound> = {
  beat: {
    frequency: RHYTHM_CLICKS.METRONOME_CLICK_FREQUENCY,
    volume: RHYTHM_CLICKS.METRONOME_CLICK_VOLUME,
    length: RHYTHM_CLICKS.METRONOME_CLICK_DURATION,
    wave: 'triangle',
    fadeTo: 0.01,
  },
  note: {
    frequency: RHYTHM_CLICKS.NOTE_CLICK_FREQUENCY,
    volume: RHYTHM_CLICKS.NOTE_CLICK_VOLUME,
    length: RHYTHM_CLICKS.NOTE_CLICK_DURATION,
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

      const { pending, swap: target } = stepRandomChange(
        beat,
        pendingChangeRef.current,
        panels.length
      );
      pendingChangeRef.current = pending;
      // The bar may have shrunk since the panel was picked
      if (target === null || target >= panels.length) return;

      // Nothing to swap to when the pool holds only the pattern already there
      const next = getRandomPatternExcept(panels[target], poolPatterns);
      if (!next) return;

      setPanels((prev) => prev.map((pattern, index) => (index === target ? next : pattern)));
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
      const beat = getNextBeat(previous, panels.length);
      // The count-in bar clicks every beat, whatever the sound switches say
      if (beat < 0) {
        return { beat, length: 60 / bpm, clicks: [{ offset: 0, sound: CLICK_SOUNDS.beat }] };
      }
      return {
        beat,
        length: 60 / bpm,
        clicks: rhythmClicksForBeat(panels[beat], playAudio, playMetronome).map(
          ({ offset, kind }) => ({ offset, sound: CLICK_SOUNDS[kind] })
        ),
      };
    },
    (beat) => {
      if (beat < 0) return;
      if (skipNextBeatRef.current) {
        skipNextBeatRef.current = false;
        return;
      }
      handleBeat(beat);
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
    setPanels((prev) => prev.map((current, index) => (index === panelIndex ? pattern : current)));
  }, []);

  /**
   * Add or remove beats at the end of the bar
   */
  const changeBeatCount = useCallback((delta: number) => {
    setPanels((prev) => resizePanels(prev, delta));
    // A panel waiting to swap may be gone; the next bar picks again
    pendingChangeRef.current = null;
    setChangedPanels([]);
  }, []);

  /**
   * Randomize all panel patterns
   */
  const randomizeAll = useCallback(() => {
    // An empty pool leaves the panels as they are
    if (poolPatterns.length === 0) return;

    setPanels((prev) => prev.map(() => getRandomPattern(poolPatterns)));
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
    setBpmState(clampBpm(newBpm));
  }, []);

  // Count-in beats are negative; the page counts them from 1 above the panels
  const countIn = currentBeat !== null && currentBeat < 0 ? currentBeat + panels.length + 1 : null;
  // A beat the bar no longer has, after removing one, shows as no panel
  const panelBeat: BeatIndex | null =
    currentBeat !== null && currentBeat >= 0 && currentBeat < panels.length ? currentBeat : null;

  // Memoized return value
  return useMemo(
    () => ({
      // State
      panels,
      changedPanels,
      isPlaying,
      currentBeat: panelBeat,
      countIn,
      randomChangeMode,
      playAudio,
      playMetronome,
      randomPool,
      bpm,
      // Actions
      togglePlay,
      setPattern,
      randomizeAll,
      changeBeatCount,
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
      panelBeat,
      countIn,
      randomChangeMode,
      playAudio,
      playMetronome,
      randomPool,
      bpm,
      togglePlay,
      setPattern,
      randomizeAll,
      changeBeatCount,
      setRandomChangeMode,
      updateRandomPool,
      setPlayAudio,
      setPlayMetronome,
      setBpm,
    ]
  );
};
