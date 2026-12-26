/** Plain-language explanation of the practice plan, shown in the page help modal */

import type { HelpContent } from '@/shared/types/help';

export const PRACTICE_HELP: HelpContent = {
  title: 'Practicing with a plan',
  paragraphs: [
    'Answer a few questions and you get a weekly plan. Each practice day has a warm-up, a rhythm exercise, one to three topics you chose, and a round of finding notes.',
    'A session opens each step on its own page, already set up, and counts down the minutes. The bar shows what to play. When the time is up you hear a chime, and the step stays open until you press Next.',
  ],
  tips: [
    'Press Next early when a step feels easy, or stay on it after the chime.',
    "Start any day's routine on any day. The minutes count for today.",
    'If you close the app during a session, it waits for you, paused, until the end of the day.',
  ],
  reading: [],
  videos: [],
};
