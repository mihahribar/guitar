/**
 * Plain-language explanation of metronome practice, shown in the page help modal
 */

import type { HelpContent } from '@/shared/types/help';

export const METRONOME_HELP: HelpContent = {
  title: 'Practising with a metronome',
  teaser: 'New to practising with a click?',
  paragraphs: [
    'A metronome clicks a steady beat so you can hear when you rush or drag. Set the tempo in beats per minute, pick how many beats make a bar, and the first beat of each bar clicks higher so you always know where "1" is.',
    'Subdivisions add quieter clicks between the beats: two for eighths, three for triplets, four for sixteenths, or an uneven pattern such as dotted eighths or a swing feel. Hearing the in-between notes is what keeps fast passages even.',
  ],
  tips: [
    'Find a tempo where you play a passage cleanly, then raise it a few BPM at a time.',
    "Not sure of a song's tempo? Tap the Tap button along with the recording.",
    'Set the timer for a short, focused block, say five minutes on one exercise.',
    'Practise with the click on beats 2 and 4 only by setting 2 beats per bar and turning the accent off, then count the bar in fours.',
  ],
  reading: [
    { label: 'Metronome', url: 'https://en.wikipedia.org/wiki/Metronome', source: 'Wikipedia' },
    {
      label: 'Tempo and its Italian markings',
      url: 'https://en.wikipedia.org/wiki/Tempo',
      source: 'Wikipedia',
    },
  ],
  videos: [],
};
