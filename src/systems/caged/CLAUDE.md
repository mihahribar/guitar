# CAGED system

- **5 moveable shapes** (C, A, G, E, D) for both major and minor; minor patterns are a parallel set with flattened thirds, kept together in `CAGED_SHAPES_BY_QUALITY` and selected at runtime by `chordQuality`.
- **Major and minor variants share** colours and root note positions for each shape.
- **Root and shape are separate**: the root is a pitch class (`root: number`, any of the 12), while shapes keep their C/A/G/E/D letters. `CHROMATIC_VALUES` holds each shape's own open-chord root, which is how a shape is moved to any other root.
- **Intervals**: major chord 0, 4, 7; minor chord 0, 3, 7. Pentatonic: major 0, 2, 4, 7, 9; minor 0, 3, 5, 7, 10. Blue note (`BLUE_NOTE`): major ♭3 = 3, minor ♭5 = 6.
- **`buildCagedPositions`** in `src/shared/utils/cagedPositions.ts` is pure and shared with Arpeggios; the reducer in `hooks/useCAGEDState.ts` uses `cagedSequenceLength`, which builds the same sequence, so changes to the walk affect selection behaviour too.

When changing CAGED logic, update the `useCAGEDState` tests and check all shapes, qualities and positions on the fretboard.
