/**
 * Plain-language explanation of the note and interval map, shown in the page help modal
 */

import type { HelpContent } from '@/shared/types/help';

export const NOTES_HELP: HelpContent = {
  title: 'Notes and intervals',
  teaser: 'New to the note map?',
  paragraphs: [
    'Every fret on the neck is one of twelve notes. This page shows where each one sits, so you can learn the neck the way you would learn a map: find the C notes first, then the notes around them.',
    'Switch the labels to intervals and the same dots are named by their distance from the root instead: R for the root, 3 for the major third, ♭7 for the minor seventh. An interval keeps its shape wherever the root moves, so learning "the major third is one string up and one fret back" works in every key.',
  ],
  tips: [
    'Find the root on every string, then press 0 to see every note around it.',
    'Light R, 3 and 5 with interval labels on to see the major triad shapes across the neck.',
    'Use the arrow keys to move the root a fret at a time and watch the shapes travel with it.',
  ],
  reading: [],
  videos: [],
};
