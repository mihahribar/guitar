# Songs

Songs taken apart: the chords, scales and tab of each part, and why they work. Each song is one file in `constants/`, listed in `constants/songs.ts`. A new song needs that file, a line in the list and, for its real tab, `songs/<id>.lead.json`.

- **Layout**: `components/SongMap.tsx` draws the recording as blocks (`form`). A block opens its part below: a chord chart, the picked chord, the tab, and the scale box beside it. A block that covers more than one part (`partIds`), such as a verse, shows a button for each
- **The real tab is private**: the tab of a record is copyrighted. It lives in `songs/<id>.lead.json`, which git ignores, and `useLeadTab` fetches it from the dev server only. Never put it in `src/`, tests or docs. The public site shows each part's `study`, an original phrase
- **Tab notation**: one string of tokens per bar, described at the top of `utils/tab.ts`. `parseBar` throws when a bar is not full. Lengths are in ticks, 12 to a quarter note, so triplets and sixteenths are both whole numbers. `meter` of the song sets how full a bar is, and a bar can start with its own, e.g. `3/8`
- **Outside notes** (`utils/outside.ts`): a note outside the picked scale gets a reason worked out from the chord under it, the key and the next note. A bend is judged by the note it reaches. `sourceOf` names the first scale on the song's root that has the note and the whole chord; passing notes and the starts of bends and slides get none
- **Triads in the tab** (`utils/triads.ts`): neighbouring notes that spell a whole major, minor or diminished triad with nothing between them, struck together or one by one. Mutes and ties are skipped and a beat of silence ends a run. A note two triads share goes to the triad of the chord under it. A run is explained by its own chord when that is anywhere under it, else by the chord under most of it
- **The scale follows the chord**: a tap on a bar, in the tab or the chart, picks its chord (`Spot`), and the box moves to the scale that leaves out the fewest notes played over it (`bestScales` in `utils/partTab.ts`). Picking a scale by hand pins it until Follow the chord is on again. Outside notes are held against the pinned scale, or the one that fits the whole tab best while following
- **On a phone the neck is docked** at the bottom of the screen while the tab is in view (`.neck-dock` in `src/index.css`), and a picked triad takes the scale's place there
- **Chords in a bar share it evenly**, in the chart and in the reasons, even where the record changes early
- **Link params are a public format**: `song` is a song id, left out for the first one in the list, and `part` is a part id. Keep old ids working if one has to change
- **String index 0 is the high E**, but the tab notation counts strings from 1 as players do
