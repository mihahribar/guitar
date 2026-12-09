# Rhythm game

- **Web Audio autoplay**: the AudioContext must be resumed after a user interaction (browser policy), or playback stays silent.
- The beat comes from `setInterval` in the visual beat cycler (`hooks/useRhythmCycler.ts`). On each beat, `hooks/useSubdivisionAudio.ts` books that beat's clicks from `audioContext.currentTime` onward, so a late timer makes a late click.
- Test changes across different BPM values and pattern combinations.
- **Pattern ids are part of shared links** (`panels=`, `pool=` in `utils/urlState.ts`): renaming one breaks links already sent; keep the old id working.
