# Arpeggios

- **Position**: every chord tone of the type inside one major CAGED shape's frets, widened one fret each side (`shapeWindow`). A pitch on two strings keeps its lower fret (`dedupeUnisonsByLowestFret`)
- **One box per letter**: every type uses the major shape's window, so changing the type changes the tones and leaves the box still. `SET_QUALITY` keeps the anchor for this reason
- **Types**: the triads (major, minor, diminished, augmented) and the sevenths (maj7, 7, m7, m7♭5, °7), combined in `ARPEGGIO_TYPES` (`constants/types.ts`) from the shared `TRIAD_QUALITIES` and `SEVENTH_QUALITIES`, which Triads and 7ths use too. The type ids are the shared quality ids. The page shows a Chords switch (Triads or 7ths, emerald, as on Progressions) and a quality row for that family. The family is not stored: it comes from the type (`familyOf`). Switching family moves to the matching type (`typeInFamily`): a triad to the seventh built on it, a seventh to the triad under it, augmented to maj7. `↑`/`↓` step through the current family only. Dots are labelled by chord tone
- **Shared with CAGED**: the shape table, the position walk and the window helpers live in `src/shared/` (`cagedShapes.ts`, `cagedPositions.ts`, `fretWindow.ts`). A change there moves both pages
- **Selection**: as 3NPS, `shapes` plus an `anchorFret`, with `wholeNeck` separate. `←`/`→` rotate every selected letter along C A G E D by the lead's step
- **Ids are part of shared links** (`type=`, `shapes=`): renaming a quality id or a letter breaks links already sent
- **String index 0 is the high E** (matches `STANDARD_TUNING`/`STRING_NAMES`)

When changing `utils/arpeggios.ts` or the shared CAGED helpers, update the tests and check every type in every position against a real guitar, most of all boxes that cross the G-B pair.
