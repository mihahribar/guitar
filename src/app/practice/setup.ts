/** The setup questions: what is chosen so far, and which choices follow from others */

import { answersOf, buildPlan, defaultTopics, sortTopics } from './plan';
import type { Goal, LearnerType, Plan, SetupAnswers, Topic, Weekday } from './types';

export const DAILY: readonly Weekday[] = [0, 1, 2, 3, 4, 5, 6];
export const EVERY_OTHER_DAY: readonly Weekday[] = [0, 2, 4, 6];

export interface SetupState {
  answers: SetupAnswers;
  /** The learner chose the topics, so a new type or goal leaves them alone */
  ownTopics: boolean;
}

const sameItems = <T>(a: readonly T[], b: readonly T[]) =>
  a.length === b.length && a.every((item) => b.includes(item));

/** Whether the topics are the ones suggested for the type and goal */
export const hasSuggestedTopics = ({ type, goal, topics }: SetupAnswers): boolean =>
  sameItems(topics, defaultTopics(type, goal));

/** The answers of `plan`, or a gentle start for a new learner */
export function startSetup(plan?: Plan): SetupState {
  const answers: SetupAnswers = plan
    ? answersOf(plan)
    : {
        type: 'open',
        goal: 'songs',
        topics: defaultTopics('open', 'songs'),
        weekdays: [...EVERY_OTHER_DAY],
        minutes: 30,
      };
  return { answers, ownTopics: !hasSuggestedTopics(answers) };
}

/** Changes the type, the goal, or both; topics follow until the learner chooses their own */
export function setProfile(
  { answers, ownTopics }: SetupState,
  profile: { type?: LearnerType; goal?: Goal }
): SetupState {
  const next = { ...answers, ...profile };
  return {
    answers: ownTopics ? next : { ...next, topics: defaultTopics(next.type, next.goal) },
    ownTopics,
  };
}

export function toggleTopic({ answers }: SetupState, topic: Topic): SetupState {
  return {
    answers: { ...answers, topics: sortTopics(toggle(answers.topics, topic)) },
    ownTopics: true,
  };
}

export function suggestTopics({ answers }: SetupState): SetupState {
  return {
    answers: { ...answers, topics: defaultTopics(answers.type, answers.goal) },
    ownTopics: false,
  };
}

/** The list without `item`, or with it added at the end */
export function toggle<T>(items: readonly T[], item: T): T[] {
  return items.includes(item) ? items.filter((other) => other !== item) : [...items, item];
}

export function toggleWeekday(weekdays: readonly Weekday[], weekday: Weekday): Weekday[] {
  return toggle(weekdays, weekday).sort((a, b) => a - b);
}

export function presetOf(weekdays: readonly Weekday[]): 'daily' | 'alternate' | 'own' {
  if (sameItems(weekdays, DAILY)) return 'daily';
  return sameItems(weekdays, EVERY_OTHER_DAY) ? 'alternate' : 'own';
}

/** Chosen topics that no day of the week has time for */
export function topicsWithoutRoom(answers: SetupAnswers): Topic[] {
  const { days } = buildPlan(answers);
  return answers.topics.filter(
    (topic) => !days.some(({ steps }) => steps.some(({ kind }) => kind === topic))
  );
}
