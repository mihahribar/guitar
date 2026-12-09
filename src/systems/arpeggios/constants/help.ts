/**
 * Plain-language explanation of arpeggio positions, shown in the page help modal
 */

import type { HelpContent } from '@/shared/types/help';

export const ARPEGGIOS_HELP: HelpContent = {
  title: 'Arpeggios',
  teaser: 'New to arpeggios?',
  paragraphs: [
    'An arpeggio is a chord played one note at a time. A triad arpeggio has three notes: the root, third and fifth. A seventh arpeggio adds the seventh. Each dot here is labelled with the chord tone it plays, so you can hear and see what each note does in the chord.',
    'Each position comes from one CAGED chord shape. Take the frets that shape covers, add one fret on each side, and every chord tone inside that box is the arpeggio. Five shapes give five positions, and together they cover the whole neck.',
    'The box stays put when you change the type. Switch from major to maj7 and 7 in one position to see the seventh join the triad, or step through m7, m7♭5 and °7 and watch which tones move a fret.',
  ],
  tips: [
    'Play each position slowly from the lowest note to the highest and back, one note per beat.',
    'Stack two neighbouring shapes to see the notes they share, then walk them up the neck with the arrow keys.',
    'Use ↑ and ↓ to change the quality without leaving the position, and the Chords switch to go between a triad and its seventh.',
  ],
  reading: [],
  videos: [],
};
