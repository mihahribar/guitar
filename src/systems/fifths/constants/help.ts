/**
 * Plain-language explanation of the circle of fifths, shown in the page help modal
 */

import type { HelpContent } from '@/shared/types/help';

export const FIFTHS_HELP: HelpContent = {
  title: 'The circle of fifths',
  teaser: 'New to keys and key signatures?',
  paragraphs: [
    'The circle puts the twelve major keys in order of their key signatures. Going clockwise from C, each key is a fifth higher and adds one sharp: G has one, D has two. Going counterclockwise, each key is a fifth lower and adds one flat: F has one, B♭ has two. At the bottom the two sides meet, and three keys can be written either way, such as F♯ major (six sharps) and G♭ major (six flats).',
    'Every major key shares its signature with a minor key, its relative minor, shown on the inner ring. The five keys next to the one you pick are its closely related keys, each a signature at most one sharp or flat away. Together with the key itself, those six cells are also the chords of the key. The seventh chord, the diminished vii°, has no place on the circle and appears only in the list.',
  ],
  tips: [
    'Pick a key, then follow a chord link to see that chord on the fretboard.',
    'Play I, IV and V of a key one after another: the three majors next to each other on the circle.',
    'Songs often move to a neighbouring key on the circle, because it changes only one note.',
  ],
  reading: [
    {
      label: 'Circle of fifths',
      url: 'https://en.wikipedia.org/wiki/Circle_of_fifths',
      source: 'Wikipedia',
    },
    {
      label: 'Key signature',
      url: 'https://en.wikipedia.org/wiki/Key_signature',
      source: 'Wikipedia',
    },
    {
      label: 'Closely related key',
      url: 'https://en.wikipedia.org/wiki/Closely_related_key',
      source: 'Wikipedia',
    },
  ],
  videos: [],
};
