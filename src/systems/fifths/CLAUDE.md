# Circle of fifths

- **Notes are line-of-fifths positions, not pitch classes**: `src/shared/utils/keys.ts` stores C = 0, G = 1, F = -1, so G♭ (-6) and F♯ (6) stay different notes. A key is `{ fifths, mode }`, where `fifths` is its signature (-7 to 7). Convert to a pitch class with `pitchClass` only at the edge.
- **The `/fifths/` link keeps the spelling**: `key=Gb` and `key=F#` are different keys. A spelling no key uses, such as `G#` major, snaps to its enharmonic key with fewer accidentals.
- **Chord links write other pages' params as literals** (`utils/links.ts`), because systems never import each other. Those params are the other pages' public link format. If one of them changes, update `links.ts` and its test as well.
- **3NPS is keyed by the parent major**: a chord links to `/3nps/?key=<relative major>&modes=<its degree's mode>`, so E minor's i opens G aeolian.
- **The fretboard pages still spell with sharps**: a `key=Bb` link opens a page labelled A#. Teaching them flat spellings is a planned follow-up that will reuse `keys.ts`.
