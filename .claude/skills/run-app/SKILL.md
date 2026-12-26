---
name: run-app
description: Start Fretboard Lab on a private port and drive it in a headless browser with the Playwright MCP tools, to see a change working, reproduce a UI bug, or check the mobile layout. Use before claiming a UI change works.
---

# Run and look at the app

## Start your own dev server

Several agents can work in parallel worktrees, so never assume port 5173 and never reuse a
server you did not start.

1. Run `npm run dev:agent` in the background. It asks the OS for a free port.
2. Read the server's output for the `Local:` line, for example `http://localhost:60563/`. That
   URL is yours for the session.
3. Stop the server when you are done.

In a fresh worktree, run `npm install` first. If a Playwright tool says the browser is not
installed, run `npx @playwright/mcp@0.0.86 install-browser chrome-for-testing` once.

## Drive the page

The `mcp__playwright__*` tools run a headless Chromium with an in-memory profile, one per
session.

- `browser_navigate` to `<your URL>/<page>/`. Pages are listed in `APP_PAGES` in
  `src/app/navigation/pages.ts`: `caged`, `3nps`, `triads`, `sevenths`, `arpeggios`,
  `chords`, `fifths`, `progressions`, `rhythm`, `metronome`, `notes`,
  `intervals`, `find`, `practice`.
- `browser_snapshot` returns the accessibility tree with element refs. Use it to find and
  click chips and buttons. It is cheaper than a screenshot. A ref is valid only in the browser
  session that took the snapshot, so take a fresh snapshot before clicking.
- `browser_take_screenshot` when you need to see the fretboard itself: note colours, split
  colours on shared notes, overlay boxes, layout. Run `browser_wait_for` with `time: 2`
  first, after a navigation or a change of selection. On mobile the fretboard scrolls to the
  selected shape after it renders, and an earlier screenshot shows the wrong frets.
- `browser_press_key` for the keyboard walk: `ArrowLeft`, `ArrowRight`, number keys,
  `Shift+1`.
- `browser_console_messages` after each change. A React warning or error is a bug. Three
  messages are expected on localhost and are not bugs: the React DevTools hint, the
  `goatcounter: not counting` warning, and a 404 for `/favicon.ico`.

Every page keeps its settings in the query string. To reach an exact setup, set it once in the
UI and copy the URL from the snapshot, or build it from the parsers in
`src/shared/utils/urlParams.ts`. Put that URL in your report so a person can open the same
state.

## Check both layouts

The fretboard has a separate mobile layout. Check each UI change twice:

- desktop: `browser_resize` to 1440x900
- mobile: `browser_resize` to 390x844

## Report

Say which URLs and viewports you checked and what you saw. Screenshots land in
`.playwright-mcp/`, which git ignores.
