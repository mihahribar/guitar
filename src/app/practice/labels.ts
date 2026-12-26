/** Names and one-line explanations of the plan's parts, as the page shows them */

import { titleForPage } from '../navigation/navItems';
import type { Goal, LearnerType, StepKind, Topic, Weekday } from './types';

interface Choice {
  label: string;
  description: string;
}

export const LEARNER_CHOICES: Record<LearnerType, Choice & { level: string }> = {
  open: {
    label: 'Open String',
    level: 'Beginner',
    description: 'You are starting out, or still learning your first open chords.',
  },
  barre: {
    label: 'Barre Regular',
    level: 'Intermediate',
    description: 'You can play barre chords and want to use more of the neck.',
  },
  shredder: {
    label: 'Shredder',
    level: 'Expert',
    description: 'You know your scales and chords and want fast, demanding drills.',
  },
};

export const GOAL_CHOICES: Record<Goal, Choice> = {
  songs: {
    label: 'Play songs',
    description: 'Learn chords and change between them in time.',
  },
  solos: {
    label: 'Play solos',
    description: 'Learn the notes and patterns behind melodies and lead lines.',
  },
  neck: {
    label: 'Know the whole neck',
    description: 'Find the chord or note you want at any fret.',
  },
};

/** Written for someone who has never met the term */
export const TOPIC_DESCRIPTIONS: Record<Topic, string> = {
  caged: 'Five chord shapes, C, A, G, E and D, that you move along the neck to play any chord.',
  scales: 'The notes that sound right together in a key.',
  '3nps': 'Scale patterns with three notes per string, made for playing fast.',
  chords: 'How to finger a chord, and other places to play it.',
  progressions: 'Chords played one after another, as in a song.',
  triads: 'Small chords of three notes, on three strings.',
  sevenths: 'Chords of four notes, with the richer sound of blues and jazz.',
  arpeggios: 'The notes of a chord played one at a time.',
};

/** The step's name; a topic is called what its page is called */
export function stepLabel(kind: StepKind): string {
  if (kind === 'warmup') return 'Warm-up';
  return titleForPage(kind).label;
}

const WEEKDAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export const weekdayName = (weekday: Weekday): string => WEEKDAY_NAMES[weekday];

const LIST = new Intl.ListFormat('en');

/** `Chords, CAGED, and Triads` */
export const joinLabels = (kinds: readonly StepKind[]): string => LIST.format(kinds.map(stepLabel));

export const minutesText = (minutes: number): string =>
  `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
