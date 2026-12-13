/**
 * Plain-language explanation of the intervals page, shown in the page help modal
 */
import type { HelpContent } from '@/shared/types/help';

export const INTERVALS_HELP: HelpContent = {
  title: 'Intervals',
  paragraphs: [
    'An interval is the distance between two notes. On a guitar each interval has a shape: a minor 3rd is always the same few frets and strings apart, so once you know the shape you can play it from any root.',
    'The one exception is the pair of G and B strings, which sit a major 3rd apart where every other pair is a 4th. Any shape that crosses them moves one fret higher.',
  ],
  tips: [
    'Pick one interval, then press ↑ and ↓ to move the root across the strings and watch where the shape changes.',
    'Pick the 3rd and switch between Major and Minor: every 3rd moves one fret toward the nut.',
    'Find the octave from every string: it is two strings up and two frets higher, three across G and B.',
  ],
  reading: [],
  videos: [],
};
