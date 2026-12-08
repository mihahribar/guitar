# Notes (note and interval map)

- **One view**: a root plus a set of lit tones, each tone stored as semitones above the root (`tones: number[]`, never empty). "Every C" is root C with only R lit. A label toggle (`intervalLabels`) names each dot by note or by interval
- **Tones** (`TONES` in `constants/index.ts`): R ♭2 2 ♭3 3 4 ♭5 5 ♭6 6 ♭7 7, one fixed name per semitone. The tritone is always ♭5 and the minor sixth always ♭6
- **Spelling from the interval**: `spellNote` moves the root's letter by the tone's `steps` and adds whatever accidental reaches the pitch, so F's ♭7 is E♭ and D♭'s ♭6 is B♭♭. Never spell with `CHROMATIC_TO_NOTE_NAME`, which is sharps only
- **Roots** (`ROOTS`): C D♭ D E♭ E F F# G A♭ A B♭ B, one spelling per pitch class. A sharp key in a link (`key=C#`) lands on that pitch's spelling
- **Keys**: `←`/`→` move the root a semitone, `1`-`7` are scale degrees (R, 2, 3, 4, 5, 6, 7), so the five flat tones have no key. `0` lights every tone or collapses to R, `N` switches labels
- **Link params are a public format**: `key`, `tones` (tokens `R b2 2 b3 3 4 b5 5 b6 6 b7 7`, `♭` also read) and `int`. Keep old tokens working if one has to change
- **String index 0 is the high E** (matches `STANDARD_TUNING`/`STRING_NAMES`)

When changing `utils/notes.ts` or the tones, run `utils/notes.test.ts`: it checks every root against every tone, and spot-checks frets against a real guitar.
