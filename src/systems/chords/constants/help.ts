/**
 * Plain-language explanation of chord names, shown in the page help modal
 */

import type { HelpContent } from '@/shared/types/help';

export const CHORDS_HELP: HelpContent = {
  title: 'How a chord gets its name',
  teaser: 'Wondering why one shape has several names?',
  paragraphs: [
    "A chord is named from its root and the intervals above it. A major 3rd and a perfect 5th over C make C major. Swap the 3rd for a minor 3rd and it is C minor. Add a minor 7th and it is C7. The letters under each string show that note's role: R for the root, 3 for the third, b7 for the flat seventh, and so on.",
    'When the lowest note is not the root, the name gets a slash: C/E is a C chord with E in the bass. The same notes can also make more than one chord. C E G A is C6 when C is the root and Am7 when A is. The finder shows the name where the bass note is the root first and lists the other readings under it. Tap one to see the strings relabelled.',
    "Guitar voicings often leave notes out. The 5th rarely changes a chord's sound, so it may be missing from any chord that doesn't alter it, and a 13 chord usually drops its 9th and 11th. The finder still names these chords. It does not name rootless voicings, where the root is only implied.",
  ],
  tips: [
    'Tap above the nut to switch a string between open (o) and muted (x).',
    'Tap a dot again to mute that string, or press Clear to mute them all and start a shape where you are on the neck.',
    'Use the up and down arrows in the toolbar to move the box along the neck. A dot outside the box shows its fret number at the edge.',
    'Pick a root, a type and a bass note at the top to see how a chord is played.',
    'Press the left and right arrows in the toolbar to play the same chord in its next shape down or up the neck. The count between them shows which shape you are on.',
    'Share the page to send a student the exact shape and name you picked.',
  ],
  reading: [
    {
      label: 'Chord names and symbols',
      url: 'https://en.wikipedia.org/wiki/Chord_names_and_symbols_(popular_music)',
      source: 'Wikipedia',
    },
    { label: 'Slash chord', url: 'https://en.wikipedia.org/wiki/Slash_chord', source: 'Wikipedia' },
  ],
  videos: [],
};
