# Progressions (chords in a key)

- **Harmony**: `utils/harmony.ts` stacks the major scale in thirds. Triads are I ii iii IV V vi vii°, seventh chords Imaj7 ii7 iii7 IVmaj7 V7 vi7 viiø7. Major keys only
- **Spelling**: chord and key names follow the key (`spellScale`), so F major has Bb and F# major has E#. `KEY_NAMES` holds the 12 keys as usually written. Other pages still spell with sharps
- **Shapes come from shared**: `system.ts` (`FAMILIES`) wraps the Triads and 7ths builders in `src/shared/utils/{triads,sevenths}.ts`, with their string sets and inversion colours
- **One string set at a time**: voice leading compares voicings on the same strings, so a move is the fret distance summed over the strings
- **Voice leading** (`utils/voiceLeading.ts`): the first chord is fixed at `startFret`. A dynamic-programming pass picks the other voicings to minimise the total move around the loop, last chord back to the first included. Ties go to the path nearer the first chord, then the lower voicing, so a link always gives the same path. Tests compare it with a brute-force search
- **No two voicings on one set share a position** (checked for every root, quality and set), so `at` names one voicing exactly
- **Display**: the current chord in solid dots coloured by inversion, the next chord as dashed ghosts, and a ring on a note the next chord keeps. `getDotDescription` tells a screen reader which is which
- **Drafts**: the builder allows 0 or 1 chords while editing. They are drawn but left out of the link
- **Link params are a public format** (`key chords prog set at`): `set` reuses the Triads chip labels and the 7ths ids. Keep old names working if one has to change. `prog` keeps repeats (I-I-IV-V), so it does not use the shared `parseList`, which removes duplicates
- **String index 0 is the high E** (matches `STANDARD_TUNING`/`STRING_NAMES`)

When changing the harmony or voice leading, run the tests and play the changed progressions on a real guitar.
