# Progressions (chords in a key)

- **Harmony**: `utils/harmony.ts` stacks the key's scale in thirds. Major gives I ii iii IV V vi vii° (Imaj7 ii7 iii7 IVmaj7 V7 vi7 viiø7). Minor uses natural minor except V, which is major (V7) from harmonic minor's raised 7th: i ii° III iv V VI VII (i7 iiø7 IIImaj7 iv7 V7 VImaj7 VII7). The raised 7th is only the V chord's 3rd, so chord roots are always natural minor
- **Degrees are shared by both modes**: switching mode keeps the progression, so ii-V-I in major becomes ii°-V-i in minor. Each mode has its own `PRESETS`, labelled with its numerals (a test checks the labels)
- **Spelling**: chord and key names follow the key (`spellScale`, which spells with the shared `src/shared/utils/keys.ts`, as the Fifths page does), so F major has Bb and F# major has E#. `KEY_NAMES` holds the 12 keys of each mode as usually written, the spelling with fewer accidentals: Db major but C#m, Ab major but G#m. Other pages still spell with sharps
- **Shapes come from shared**: `system.ts` (`FAMILIES`) wraps the Triads and 7ths builders in `src/shared/utils/{triads,sevenths}.ts`, with their string sets and inversion colours
- **One string set at a time**: voice leading compares voicings on the same strings, so a move is the fret distance summed over the strings
- **Voice leading** (`utils/voiceLeading.ts`): the first chord is fixed at `startFret`. A dynamic-programming pass picks the other voicings to minimise the total move around the loop, last chord back to the first included. Ties go to the path nearer the first chord, then the lower voicing, so a link always gives the same path. Tests compare it with a brute-force search
- **No two voicings on one set share a position** (checked for every root, quality and set), so `at` names one voicing exactly
- **Display**: the current chord in solid dots coloured by inversion, the next chord as dashed ghosts, and a ring on a note the next chord keeps. `getDotDescription` tells a screen reader which is which
- **Editing** (`ProgressionEditor`): the preset menu, the chords and Edit share one row. Edit puts a grip (drag, or arrow keys on the focused grip) and an × on each chord and opens the key's chords over the neck. Moving or removing a chord keeps the chord on the neck shown (`MOVE_CHORD`, `REMOVE_AT`)
- **Drafts**: editing allows 0 or 1 chords. They are drawn but left out of the link
- **Link params are a public format** (`key q chords prog set at notes`): `q=minor` matches CAGED's param, and `key` is written in the mode's spelling (`key=G%23&q=minor`) but read in either: `set` reuses the Triads chip labels and the 7ths ids. Keep old names working if one has to change. `prog` keeps repeats (I-I-IV-V), so it does not use the shared `parseList`, which removes duplicates
- **String index 0 is the high E** (matches `STANDARD_TUNING`/`STRING_NAMES`)

When changing the harmony or voice leading, run the tests and play the changed progressions on a real guitar.
