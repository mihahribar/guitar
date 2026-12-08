# Chords

The chord finder: the player taps frets on the shared `ChordBox` (`src/shared/components/ChordBox.tsx`) and `utils/recognise.ts` names the chord. A chord dictionary is planned as a second mode on this page, reusing the box.

- **String order**: shapes are indexed like the rest of the app, index 0 = high E. The box draws low E on the left, and the link writes low E first, so both reverse the index.
- **Vocabulary**: `constants/chordTypes.ts` maps each type's semitones to the label shown under the string, plus the tones that may be missing. An unaltered 5th is always optional, a 13 may drop its 9 and 11, and an 11 may drop its 3rd. Table order is the last ranking key, so keep simpler types first.
- **Ranking**: readings with the bass as the root come first, then those with fewer omitted tones, then table order. The root must sound, so rootless voicings are never named.
- **Spelling**: names use `CHORD_NOTE_NAMES` (Eb, Ab, Bb); the other pages keep sharps.
- **Window**: the box shows 5 frets and slides only while every fretted dot stays visible (`windowRange` in `src/shared/utils/chordBox.ts`). The window is not in the link.
- **Links** (`utils/urlState.ts`): `frets=x32010`, dashed as `x-10-12-12-11-x` when any fret is 10 or above, and `as=Am7/C` for a chosen reading other than the primary. A shape wider than 5 frets is rejected. These formats and the chord names are part of shared links: renaming a suffix breaks links already sent.

When changing a chord type, recheck the `recognise.test.ts` shapes note by note against a real guitar.
