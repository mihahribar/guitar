# Intervals

- **One root, one string**: the root is a fret on one string (`rootString`, `rootFret`), not just a note, because the shape of an interval depends on the strings it crosses. `↑`/`↓` move the root to the same pitch on the next string (`moveToString`), `←`/`→` slide it a fret along its string, and tapping a fret puts it there
- **Hand position**: the page draws every note of the selected intervals within `shapeWindow` (3 frets below the root to 4 above), matched by pitch class, so notes below the root show too and read as the same label
- **Interval numbers and quality**: the chips are the numbers 2 to 8 (`INTERVAL_NUMBERS`), and a Major or Minor switch picks the 2nd, 3rd, 6th and 7th. The 4th, 5th and octave are perfect in both, so the tritone has no chip. Selection stores the numbers, and the semitones are derived (`semitonesOf`)
- **Keys**: the digits 2 to 8 toggle the interval with that number, not the chip at that index as on the pattern pages, `Q` switches the quality, `0` selects every number
- **Generated from pitch**: frets come from `absoluteOpenPitches`, so the G-B major 3rd shifts every shape that crosses it without a special case
- **The neck** is built with the shared `buildNeckDots` and pinned by golden tables in `src/app/__golden__/`
- **Link params are a public format**: `str` (string number as players count, 1 = high e), `at`, `ints` (interval numbers), `q=minor` (as on CAGED), `notes`, and `key` to place a note without `at`. Keep old values working if one has to change
- **String index 0 is the high E** (matches `STANDARD_TUNING`/`STRING_NAMES`)

When changing `utils/intervals.ts`, update its tests and check the shapes on a real guitar, most of all the ones that cross the G-B pair.
