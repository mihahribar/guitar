# Rhythm game

- **Web Audio autoplay**: the AudioContext must be resumed after a user interaction (browser policy), or playback stays silent.
- **Timing comes from the audio clock**: the shared `useClickScheduler` (`src/shared/hooks/`), as on the metronome, books each beat's clicks up to 100 ms ahead against `audioContext.currentTime`. `useRhythmGame` says what a beat holds (`rhythmClicksForBeat`) as it is booked, and the panel highlight and random change follow the beat as it is heard. Never time clicks with `setTimeout` alone.
- Test changes across different BPM values and pattern combinations.
- **Pattern ids are part of shared links** (`panels=`, `pool=` in `utils/urlState.ts`): renaming one breaks links already sent; keep the old id working.
- **The bar is 2 to 8 beats**, one panel each. A link's `panels=` holds one id per beat, so its length is the bar length; a list outside that range falls back to 4 beats. Older links always hold 4 ids.
- **Every run opens with a count-in bar**: `getNextBeat` numbers those beats from `-beatCount` to `-1`, so beat 0 is always the first panel and random change ignores the count-in.
