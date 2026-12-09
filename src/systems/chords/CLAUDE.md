# Chords

A chord dictionary and finder on one page, both driving `ChordBox` (`components/ChordBox.tsx`, with its logic in `utils/chordBox.ts`). Tapping the box names the chord through `utils/recognise.ts`. Picking a root, type and bass in `components/ChordPicker.tsx` loads that chord through `findVoicings`.

- **Picker** (`ChordPicker.tsx`): its selects show the active reading. They are not state of their own, so tapping the box updates them, and they show "—" when the shape names no chord. A pick loads the voicing nearest the current window (`nearestVoicing`), so switching chords keeps the player's place on the neck. The bass select offers only the chord's own tones. Some slash chords have no playable shape; the picker says so and leaves the box alone. A picked chord is written to the link as `frets` and `as`, like a tapped one, so the page has no mode param.

- **String order**: shapes are indexed like the rest of the app, index 0 = high E. The box draws low E on the left, and the link writes low E first, so both reverse the index.
- **Vocabulary**: `constants/chordTypes.ts` maps each type's semitones to the label shown under the string, plus the tones that may be missing. An unaltered 5th is always optional, a 13 may drop its 9 and 11, and an 11 may drop its 3rd. Table order is the last ranking key, so keep simpler types first.
- **Ranking**: readings with the bass as the root come first, then those with fewer omitted tones, then table order. The root must sound, so rootless voicings are never named.
- **Spelling**: names use `CHORD_NOTE_NAMES` (`constants/noteNames.ts`: Eb, Ab, Bb); the other pages keep sharps.
- **Layout**: a neck panel holds only `ChordBox`, and a control panel beside it (under it on a phone) groups the controls as Chord (picker, name, readings), Voicing (Lower, Higher) and Neck (▲, ▼, Clear). `ChordBox` draws no buttons of its own, so the dictionary can reuse it bare.
- **Window**: the box shows 5 frets and slides freely from fret 1 to 17. A dot outside the window shows as an arrow and its fret number at the edge of its string. The window is not in the link.
- **Voicings** (`utils/voicings.ts`): `findVoicings` searches each 4-fret position for playable shapes of the active reading: same root, type and bass, at least 3 pitch classes, adjacent sounding strings, at most 4 fingers with one barre on the lowest fret. Open strings only join shapes fretted at fret 4 or below, and those count as position 0. The best shape per position wins on strings sounding, then omitted tones, fingers and stretch. The Lower and Higher buttons step through them, and `voicings.test.ts` checks that C walks through all five CAGED shapes.
- **Links** (`utils/urlState.ts`): `frets=x32010`, dashed as `x-10-12-12-11-x` when any fret is 10 or above, and `as=Am7/C` for a chosen reading other than the primary. These formats and the chord names are part of shared links: renaming a suffix breaks links already sent.

When changing a chord type, recheck the `recognise.test.ts` shapes note by note against a real guitar.
