# Notes (note explorer)

- **One note**: the page shows every place one note (`rootPc`) sits on the neck, from the open string to the player's last fret. Pick it from the menu, step it a semitone with `←`/`→`, or tap any fret, open strings included
- **Tapping** goes through `FretboardDisplay`'s `onFretSelect`, which lays a transparent button over every fret. Those buttons stay out of the tab order (`tabIndex={-1}`), so the menu and arrows are the keyboard path and must keep offering every note
- **All Notes** works as on CAGED: `N` or the toggle turns on `showNoteNames`, which labels the natural notes on every fret
- **Spelling** (`KEY_NAMES.major` in `src/shared/utils/keys.ts`, the major key names Progressions uses): C D♭ D E♭ E F F♯ G A♭ A B♭ B, one per pitch class. Never use `CHROMATIC_TO_NOTE_NAME` or `NOTE_NAMES` for the picked note, which are sharps only. A sharp key in a link (`key=C#`) lands on that pitch's spelling
- **Link params are a public format**: `key` and `notes`. Keep old values working if one has to change
- **String index 0 is the high E** (matches `STANDARD_TUNING`/`STRING_NAMES`)
