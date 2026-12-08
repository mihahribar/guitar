/**
 * Plain-language explanation of the note explorer, shown in the page help modal
 */

import type { HelpContent } from '@/shared/types/help';

export const NOTES_HELP: HelpContent = {
  title: 'Notes on the neck',
  teaser: 'New to the note map?',
  paragraphs: [
    'Every fret on the neck is one of twelve notes, and each note turns up in several places. This page shows every place one note sits, so you can learn the neck the way you would learn a map: find all the Cs first, then the notes around them.',
    'Pick a note from the menu, or tap any fret to see every other place that note appears.',
  ],
  tips: [
    'Find the note on each string in turn, from the low E up, then check yourself against the dots.',
    'Use the arrow keys to move up a semitone at a time and watch every dot shift one fret.',
    'Turn on All Notes to see the natural note names around the one you picked.',
  ],
  reading: [],
  videos: [],
};
