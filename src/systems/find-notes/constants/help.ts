/**
 * Plain-language explanation of the note-finding games, shown in the page help modal
 */

import type { HelpContent } from '@/shared/types/help';

export const FIND_NOTES_HELP: HelpContent = {
  title: 'Find the notes',
  paragraphs: [
    'Three games for learning where the notes sit on the neck. Pick one with the switch at the top.',
    'Every game starts when you press Go on the card over the neck, and the clock starts with it.',
    'Checklist gives you one note on each string, such as C on the A string. Read the list, then press Go. Whole neck picks one note when you press Go and asks for every place it sits, on every string, up to the 21st fret. In both, tap the frets you think are right, tap a mark again to take it away, and press Done to see how you did: green is right, red is wrong, and amber shows the places you missed.',
    'Flash shows one note on one string at a time and tells you at once whether you found it. Pick how long the round lasts, press Go, and find as many as you can before the clock runs out.',
    'Most notes sit twice on a string, once below the 12th fret and once above it. In Checklist and Flash either one counts.',
  ],
  tips: [
    'Say the note out loud as you tap it.',
    'In Whole neck, press Next after Done for another note.',
  ],
  reading: [],
  videos: [],
};
