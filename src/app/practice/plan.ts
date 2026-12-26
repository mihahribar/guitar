/** Builds a weekly plan from the setup answers and applies the learner's edits to it */

import {
  TOPICS,
  type DayPlan,
  type Goal,
  type LearnerType,
  type Plan,
  type PlanStep,
  type SessionLength,
  type SetupAnswers,
  type StepKind,
  type Topic,
  type Weekday,
} from './types';

/** Every step kind, in the order a day plays them */
export const STEP_KINDS: readonly StepKind[] = ['warmup', 'rhythm', ...TOPICS, 'find'];

export const MIN_STEP_MINUTES = 1;
export const MAX_STEP_MINUTES = 60;
export const MAX_DAY_TOPICS = 3;

/** Minutes of a topic added by hand */
export const ADDED_TOPIC_MINUTES = 5;

/** Minutes of each part of a day, and how many topics share the topic minutes */
export const DAY_SPLITS: Record<
  SessionLength,
  { warmup: number; rhythm: number; topics: number; find: number; topicCount: number }
> = {
  15: { warmup: 3, rhythm: 2, topics: 7, find: 3, topicCount: 1 },
  30: { warmup: 5, rhythm: 5, topics: 16, find: 4, topicCount: 2 },
  45: { warmup: 7, rhythm: 7, topics: 26, find: 5, topicCount: 2 },
  60: { warmup: 8, rhythm: 8, topics: 36, find: 8, topicCount: 3 },
};

const DEFAULT_TOPICS: Record<Goal, Record<LearnerType, readonly Topic[]>> = {
  songs: {
    open: ['chords', 'caged'],
    barre: ['chords', 'progressions', 'caged'],
    shredder: ['progressions', 'triads', 'sevenths'],
  },
  solos: {
    open: ['scales', 'caged'],
    barre: ['scales', '3nps', 'arpeggios'],
    shredder: ['3nps', 'arpeggios', 'scales'],
  },
  neck: {
    open: ['caged', 'triads'],
    barre: ['caged', 'triads', 'arpeggios'],
    shredder: ['caged', 'triads', 'sevenths', 'arpeggios'],
  },
};

/** The topics without repeats, in `TOPICS` order */
export function sortTopics(topics: readonly Topic[]): Topic[] {
  return TOPICS.filter((topic) => topics.includes(topic));
}

/** Topics the setup preselects */
export function defaultTopics(type: LearnerType, goal: Goal): Topic[] {
  return sortTopics(DEFAULT_TOPICS[goal][type]);
}

/** Whole minutes for each of `count` topics; the remainder goes to the first ones */
function shareMinutes(total: number, count: number): number[] {
  return Array.from(
    { length: count },
    (_, i) => Math.floor(total / count) + (i < total % count ? 1 : 0)
  );
}

export function buildPlan({ type, goal, topics, weekdays, minutes }: SetupAnswers): Plan {
  const split = DAY_SPLITS[minutes];
  const chosen = sortTopics(topics);
  const topicCount = Math.min(split.topicCount, chosen.length);
  const topicMinutes = shareMinutes(split.topics, topicCount);

  const days = [...new Set(weekdays)]
    .sort((a, b) => a - b)
    .map((weekday, dayIndex): DayPlan => {
      // Each day carries on through the chosen topics where the day before stopped
      const dayTopics = sortTopics(
        topicMinutes.map((_, i) => chosen[(dayIndex * topicCount + i) % chosen.length])
      );
      return {
        weekday,
        steps: [
          { kind: 'warmup', minutes: split.warmup },
          { kind: 'rhythm', minutes: split.rhythm },
          ...dayTopics.map((kind, i): PlanStep => ({ kind, minutes: topicMinutes[i] })),
          { kind: 'find', minutes: split.find },
        ],
      };
    });

  return { type, goal, topics: chosen, minutes, days };
}

function updateDay(plan: Plan, weekday: Weekday, update: (steps: PlanStep[]) => PlanStep[]): Plan {
  return {
    ...plan,
    days: plan.days.map((day) =>
      day.weekday === weekday ? { ...day, steps: update(day.steps) } : day
    ),
  };
}

/** Replaces a day's topics; the plan stays as it is unless there are one to three of them */
export function setDayTopics(plan: Plan, weekday: Weekday, topics: readonly Topic[]): Plan {
  const kinds: StepKind[] = sortTopics(topics);
  if (kinds.length === 0 || kinds.length > MAX_DAY_TOPICS) return plan;

  return updateDay(plan, weekday, (steps) =>
    ['warmup' as const, 'rhythm' as const, ...kinds, 'find' as const].map(
      (kind) => steps.find((step) => step.kind === kind) ?? { kind, minutes: ADDED_TOPIC_MINUTES }
    )
  );
}

/** Sets a step's length, held to 1-60 whole minutes */
export function setStepMinutes(
  plan: Plan,
  weekday: Weekday,
  kind: StepKind,
  minutes: number
): Plan {
  if (Number.isNaN(minutes)) return plan;
  const held = Math.min(MAX_STEP_MINUTES, Math.max(MIN_STEP_MINUTES, Math.round(minutes)));
  return updateDay(plan, weekday, (steps) =>
    steps.map((step) => (step.kind === kind ? { ...step, minutes: held } : step))
  );
}

export function dayMinutes(day: DayPlan): number {
  return day.steps.reduce((total, step) => total + step.minutes, 0);
}

/** The answers that prefill the setup when the learner runs it again */
export function answersOf({ type, goal, topics, minutes, days }: Plan): SetupAnswers {
  return { type, goal, topics, weekdays: days.map((day) => day.weekday), minutes };
}
