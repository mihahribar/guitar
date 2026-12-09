# Metronome

- **Timing comes from the audio clock**: the shared `useClickScheduler` (`src/shared/hooks/`), which the rhythm page uses too, wakes every 25 ms and books the clicks due in the next 100 ms against `audioContext.currentTime`. `hooks/useMetronomeAudio.ts` only says what each beat holds. Never time clicks with `setTimeout` alone. The beat lights follow the same clock in a `requestAnimationFrame` loop.
- **Web Audio autoplay**: the AudioContext is created and resumed inside the Start click or key press, or playback stays silent.
- **Settings change mid-play**: the scheduler reads them from a ref at each beat, so a new tempo, bar length or subdivision starts on the next beat without a restart.
- **The beat always clicks**: `clicksForBeat` keeps the beat click even when a subdivision rests on it (offbeat, swing), so the pulse is never lost.
- **Subdivision ids are part of shared links** (`sub=` in `utils/urlState.ts`): renaming one breaks links already sent; keep the old id working.
- Notation is drawn by the shared `NotationDisplay` (`src/shared/components/notation/`), which the rhythm page uses too.
