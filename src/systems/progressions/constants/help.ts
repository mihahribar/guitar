/**
 * Plain-language explanation of chords in a key, shown in the page help modal
 */

import type { HelpContent } from '@/shared/types/help';

export const PROGRESSIONS_HELP: HelpContent = {
  title: 'Chords in a key',
  teaser: 'New to chord progressions?',
  paragraphs: [
    'Stack every note of the major scale in thirds and you get the seven chords of the key: I, ii, iii, IV, V, vi and vii°. Capital numerals are major chords, small ones minor, and vii° is diminished. Add one more third and they become Imaj7, ii7, iii7, IVmaj7, V7, vi7 and viiø7. Songs are built from these chords, and the numerals let you play the same progression in any key.',
    'A minor key gives i, ii°, III, iv, V, VI and VII. Its V is major, not minor: songs in minor raise the 7th note of the scale so V pulls home to i, which turns Em into E in A minor. As seventh chords they are i7, iiø7, IIImaj7, iv7, V7, VImaj7 and VII7.',
    'Changing chords smoothly means moving your fingers as little as possible. This page picks each chord’s shape on one string set so the notes move the shortest way, and often a note stays where it is. Step through the chords with the arrow keys and watch the dots move.',
  ],
  tips: [
    'Play ii-V-I slowly and listen for the notes that stay put while the others move by a fret or two.',
    'Move the starting chord up the neck with Shift and the arrow keys, and the whole progression follows.',
    'Switch between triads and 7ths to hear what the extra note adds.',
    'Switch to Full to play the same progression as whole chords. Each chord is coloured by its CAGED shape, and the shapes stay in one area of the neck, so you can compare them with the triads and 7ths played from the same spot.',
    'Switch the same progression between major and minor: ii-V-I becomes ii°-V-i, and only some notes move.',
    'Change the key: the shapes keep their relationship, they just move along the neck.',
    'Turn on All Notes to see the natural note names around the chord.',
  ],
  reading: [],
  videos: [],
};
