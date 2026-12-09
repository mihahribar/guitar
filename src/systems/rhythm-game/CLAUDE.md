# Rhythm game

- **Web Audio autoplay**: the AudioContext must be resumed after a user interaction (browser policy), or playback stays silent.
- **Timing comes from the audio clock**: the shared `useClickScheduler` (`src/shared/hooks/`), as on the metronome, books each beat's clicks up to 100 ms ahead against `audioContext.currentTime`. `useRhythmGame` says what a beat holds (`rhythmClicksForBeat`) as it is booked, and the panel highlight and random change follow the beat as it is heard. Never time clicks with `setTimeout` alone.
- Test changes across different BPM values and pattern combinations.
- **Pattern ids are part of shared links** (`panels=`, `pool=` in `utils/urlState.ts`): renaming one breaks links already sent; keep the old id working.
