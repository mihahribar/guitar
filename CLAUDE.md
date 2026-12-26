# Fretboard Lab

React + TypeScript app for learning guitar: CAGED chord shapes (major and minor), three-notes-per-string
scales, any scale in CAGED or notes-per-string positions, triads, seventh chords, triad and seventh arpeggios, a chord dictionary and finder, a note explorer, interval shapes, a circle of fifths, chord progressions in a key, note-finding games, rhythm practice, a metronome and a weekly practice plan. Live at [guitar.hribar.org](https://guitar.hribar.org); every push to `main`
deploys to GitHub Pages.

System-specific notes live in `src/systems/<system>/CLAUDE.md`.

## TypeScript is held at 6, not 7

TypeScript 7 type-checks this project cleanly, but `typescript-eslint` refuses
to load under it (peer range `<6.1.0`), which breaks `npm run lint` and the
pre-commit hook. Revisit once typescript-eslint#10940 ships TS 7 support.
Note that TS 7 also removed `baseUrl`, which is why `tsconfig.app.json` uses
relative `paths` entries instead.

## System isolation

Each learning system in `src/systems/` is self-contained. Systems may import from `@/shared`
but never from each other; anything two systems need goes in `src/shared/`.

## Pattern Selection (shared by CAGED, 3NPS, Triads, 7ths and Arpeggios)

All five visualizers use the same interaction, and it is the thing to preserve when
changing any of them:

- **Multi-select chips**: tapping a chip toggles that pattern on the fretboard; at least one always stays selected. Shift-click (or `⇧` + the number key) reduces the selection to just that one.
- **Group walk**: `←`/`→` move _every_ selected entry one step along the sequence, so a stacked selection keeps its spacing as it travels up the neck. With one selected this is plain next/previous.
- **Selection is state, "show all" is derived**: CAGED stores `selectedPositions: number[]` (indices into the walk) and derives `showAllShapes` from "every position selected". 3NPS stores `degrees: ModeDegree[]` plus an `anchorFret`, with `wholeNeck` as a separate toggle; Triads and 7ths follow 3NPS with `inversions` and `stringSets`, through one shared reducer (`src/shared/utils/voicingSelection.ts`). They share their whole UI too: `src/shared/components/voicing/VoicingPage.tsx` and the `useVoicing*` hooks, driven by each system's `VoicingSystem` definition in `system.ts`. Arpeggios follows 3NPS with `shapes: ChordType[]` (CAGED letters) plus an `anchorFret`.
- **Overlapping notes split their colour**: the shared `createSplitColorStyle` renders hard-edged segments, one per pattern covering that position, on all five pages.
- **One drawing of the neck**: each page describes its layers (pattern, accent, pentatonic overlay, scale) to `buildNeckDots` (`src/shared/utils/neckDots.ts`), which decides what shows at each position. `FretboardDisplay` draws the resulting `neck` map and holds no rules of its own.
- **Overlays follow the selection**: CAGED's pentatonic and scale overlays box themselves around the union of the selected shapes, falling back to full-neck maps when everything is selected.

## Shareable URLs

Every page has its own path (`/caged/`, `/scales/`, `/3nps/`, `/triads/`, `/sevenths/`, `/arpeggios/`, `/chords/`, `/fifths/`, `/progressions/`, `/rhythm/`, `/metronome/`, `/notes/`, `/intervals/`, `/find/`, `/practice/`) and keeps
its settings in the query string, so a teacher can send a link to an exact setup.

- **Paths**: GitHub Pages has no SPA fallback, so a Vite plugin in `vite.config.ts` emits an
  `index.html` per page from `APP_PAGES` (`src/app/navigation/pages.ts`). `/` is rewritten to `/caged/`.
- **Settings**: each state hook decodes `location.search` once on mount and writes changes back
  with `useUrlSync` (`replaceState`). Defaults are left out of the link. Parsers live in
  `src/shared/utils/urlParams.ts`; Triads and 7ths share `src/shared/utils/voicingUrl.ts`.
- **A link is untrusted input**: anything unrecognised falls back to its default, and a fret
  position (`at`) snaps to the nearest real pattern.
- **The params are a public format**: renaming a param, a pattern id or a string set label
  breaks links already sent to students. Keep the old name working when one has to change.
- **See also**: the header's See also menu links the current setup to related pages.
  `relatedLinks` (`src/app/navigation/relatedLinks.ts`) reads the current query with the
  page's own decoder and writes each link with the target's own encoder. It carries a key,
  quality or position only when both pages mean the same thing by it. A page missing from
  its `SOURCES` hides the button.

## Practice plan

`/practice/` ("My practice") lives in `src/app/practice/`, in the app layer, because its steps open
every system's page. It may import from systems. Systems never import from it.

- **The plan link is public**: `planUrl.ts` writes each day in full (`mon=warmup.5,rhythm.5,caged.8,find.4`),
  so a change to `buildPlan` never alters a link already sent. The step kinds, type ids and goal ids in
  `types.ts` are part of the format. The link never carries the log.
- **Opening a link**: a plan that differs from the saved one is shown first, and `usePracticePlan`
  leaves the address alone until the learner decides. Otherwise the address holds the saved plan.
- **Exercises are a table**: a row in `exercises.ts` names a page, its settings in that page's own link
  format, and one instruction. A renamed param or id on a page needs the same change there.
  `sessionSteps` picks the row from the week, the weekday and the plan's days that hold that kind, so an
  edit to one day can move the exercises of another. The page shows the same steps that Start opens.
- **Storage**: three localStorage keys in `storage.ts` hold the plan as its link query, the open session
  and a 60-day log. Reads validate and never throw.
- **Session**: `sessionStore.ts` keeps the clock outside React. Nothing moves on at zero, a reload brings
  the session back paused, and it closes when its local day ends. Finish marks today done. End session
  keeps the minutes only.

## Left-handed mode

The Neck row in the Settings menu at the foot of the page list, `SettingsMenu`, mirrors the neck for a
left-handed player: nut and open strings on the right, frets 21 to 1, high E still on top.

- **Per player, not per link**: `useHandedness` (`src/shared/hooks/handedness.ts`) reads a
  provider that keeps it in localStorage. It stays out of the URL, so a teacher's link never
  flips a student's neck.
- **Two drawings mirror**: `FretboardDisplay` (every neck page) and the Chords page's
  `ChordBox`. Pattern builders and string or fret numbers are unchanged.
- **Arrows follow the screen**: on a mirrored neck ← moves up the neck. Hooks map keys through
  `neckArrows` (`src/shared/utils/handedness.ts`), and the buttons beside the chips swap
  actions. Chip order does not change.

## Constraints

- **Music theory accuracy**: calculations must be mathematically correct; verify against a real guitar.
- **Fretboard**: 21 frets (`FRETBOARD_CONSTANTS.MAX_FRET`), standard tuning (E-A-D-G-B-E).
- **Accessibility**: keyboard navigation and ARIA labels; mobile layout matters.

## Common Gotchas

- **Fret calculations**: off-by-one errors are the usual bug.
- **TailwindCSS 4.x**: uses different syntax than v3.x.
- **Mobile layout**: the fretboard display needs special mobile considerations.

## Testing

- Run `npm run lint`, `npm run knip` and `npm run test:run` before committing. CI runs these plus `npm run format:check` and the build on every pull request, as the required `check` job, and again before each deploy from `main`.
- Pure logic is tested: pattern builders and reducers are pure functions kept outside components so they can be tested directly.
- Components are not: UI is verified by hand, in desktop and mobile layouts.
- The neck pages are pinned by golden tables (`src/app/neckGolden.test.tsx`, `src/app/__golden__/`). A diff there is a change to what a page draws. Update the tables with `npx vitest run -u src/app` only when that change is intended.
