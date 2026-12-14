/**
 * Plain-language explanation of the scales page, shown in the page help modal
 */
import type { HelpContent } from '@/shared/types/help';

export const SCALES_HELP: HelpContent = {
  title: 'Scales',
  paragraphs: [
    'A scale is a set of notes picked from the twelve. On a guitar every scale repeats all over the neck, so players learn it as a few boxes, each one a hand position, that link up into the whole neck.',
    'The CAGED positions follow the five chord shapes of the root chord. The notes-per-string positions put two notes on every string for a pentatonic, or three for a seven-note scale.',
  ],
  tips: [
    'Start with the minor pentatonic box on the root, then add the box above it and press → to walk both up the neck.',
    'Switch Labels to Degrees and find every root and ♭3 in one box before moving on.',
  ],
  reading: [],
  videos: [],
};
