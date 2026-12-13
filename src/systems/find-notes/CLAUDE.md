# Find notes (note-finding games)

- **Three games behind one switch**: `FindNotesPage` renders one of `ChecklistGame`, `WholeNeckGame` or `FlashGame` from `GAME_TYPES`, so switching unmounts the old game and starts a fresh round. Each game owns its round; the page owns only what goes in the link
- **Checklist and Whole neck grade on Done**: taps only toggle plain blue marks with no note name (`useMarkedRound`, `marksNeck`). Done runs `grade`, which turns marks green or red and shows the missed places in amber. Never show right or wrong before Done
- **Checklist** gives one note to each fret from 1 to 12 (`checklistTargets`), on a random string, listed in shuffled order. New list deals a fresh one at any time; Start over only clears the marks. A note is found at any of its frets on its string, so C on the A string counts at 3 or 15
- **Whole neck** asks for every place one note sits, frets 0 to 21, each marked on its own. It opens on a random note, the note buttons pick another, and Next moves a fourth up
- **Flash** judges each tap at once, one prompt at a time. The round starts on Go, not on the first tap: before Go the neck takes no taps and no prompt shows. The player picks the length from `FLASH_TIMES` (30 s to 5 min)
- **No All Notes switch**: the neck never shows note names here, that would give the answers away
- **Link params are a public format**: `game` (`list`, `neck`, `flash`) and `time` (seconds, from `FLASH_TIMES`, written only with Flash open). Keep old values working if one has to change
- **String index 0 is the high E** (matches `STANDARD_TUNING`), named "high E" and "low E" by `stringName`
