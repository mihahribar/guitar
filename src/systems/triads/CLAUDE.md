# Triads

- **Triad**: root, third and fifth, one note per string on three adjacent strings (close voicing)
- **String sets**: EAD, ADG, DGB, GBE, identified by their low string (5 = low E … 2 = G); multi-select
- **Inversions**: root position (root in the bass), 1st (third in the bass), 2nd (fifth in the bass); one colour each
- **Qualities**: major, minor, diminished, augmented; dots are labelled by chord tone (R, 3/♭3, 5/♭5/♯5)
- **Generated from pitch**: each higher string takes the lowest pitch above the previous note (`absoluteOpenPitches`), so the G-B shift is automatic
- **Walk**: one shared `anchorFret`; `←`/`→` step the lead triad on the lowest selected set, and every other set shows its triads nearest the anchor
- **Shared with 7ths**: the builder (`src/shared/utils/voicings.ts`), the selection reducer (`src/shared/utils/voicingSelection.ts`) and the whole page (`src/shared/components/voicing/`, `src/shared/hooks/useVoicing*.ts`). This system only supplies its data and `system.ts`, so a UI change must be checked on both pages
- **String index 0 is the high E** (matches `STANDARD_TUNING`/`STRING_NAMES`)

- **Data lives in shared**: qualities, inversion colours, string sets and `buildSequence` are in `src/shared/{types,constants,utils}/triads.ts`, because the Progressions page uses them too

When changing `src/shared/utils/triads.ts` or the shared voicing code, update the tests of both systems and check every root, quality and string set.
