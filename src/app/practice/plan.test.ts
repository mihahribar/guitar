import { describe, expect, it } from 'vitest';
import {
  answersOf,
  buildPlan,
  dayMinutes,
  defaultTopics,
  setDayTopics,
  setStepMinutes,
  STEP_KINDS,
} from './plan';
import {
  GOALS,
  LEARNER_TYPES,
  SESSION_LENGTHS,
  TOPICS,
  type SetupAnswers,
  type Weekday,
} from './types';

const EVERY_DAY: Weekday[] = [0, 1, 2, 3, 4, 5, 6];

const ANSWERS: SetupAnswers = {
  type: 'barre',
  goal: 'songs',
  topics: ['caged', 'chords', 'progressions'],
  weekdays: [0, 2, 4],
  minutes: 30,
};

describe('defaultTopics', () => {
  it('suggests two to four topics in topic order for every type and goal', () => {
    for (const type of LEARNER_TYPES) {
      for (const goal of GOALS) {
        const topics = defaultTopics(type, goal);
        expect(topics.length).toBeGreaterThanOrEqual(2);
        expect(topics).toEqual(TOPICS.filter((topic) => topics.includes(topic)));
      }
    }
    expect(defaultTopics('barre', 'songs')).toEqual(['caged', 'chords', 'progressions']);
  });
});

describe('buildPlan', () => {
  it('fills a day in playing order', () => {
    expect(buildPlan(ANSWERS).days[0]).toEqual({
      weekday: 0,
      steps: [
        { kind: 'warmup', minutes: 5 },
        { kind: 'rhythm', minutes: 5 },
        { kind: 'caged', minutes: 8 },
        { kind: 'chords', minutes: 8 },
        { kind: 'find', minutes: 4 },
      ],
    });
  });

  it('adds up to the session length with any number of topics', () => {
    for (const minutes of SESSION_LENGTHS) {
      for (let count = 1; count <= TOPICS.length; count++) {
        const topics = TOPICS.slice(0, count);
        for (const day of buildPlan({ ...ANSWERS, topics, minutes }).days) {
          expect(dayMinutes(day), `${minutes} minutes, ${count} topics`).toBe(minutes);
          const kinds = day.steps.map((step) => step.kind);
          expect(kinds).toEqual(STEP_KINDS.filter((kind) => kinds.includes(kind)));
        }
      }
    }
  });

  it('gives each topic a fair share of the days', () => {
    for (const minutes of SESSION_LENGTHS) {
      for (let count = 1; count <= TOPICS.length; count++) {
        const topics = TOPICS.slice(0, count);
        const { days } = buildPlan({ ...ANSWERS, topics, minutes, weekdays: EVERY_DAY });
        const uses = topics.map(
          (topic) => days.filter((day) => day.steps.some((step) => step.kind === topic)).length
        );
        expect(Math.max(...uses) - Math.min(...uses)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('puts days and topics in order and round-trips the answers', () => {
    const plan = buildPlan({
      ...ANSWERS,
      topics: ['progressions', 'caged', 'chords'],
      weekdays: [4, 0, 2, 0],
    });
    expect(answersOf(plan)).toEqual(ANSWERS);
  });
});

describe('setDayTopics', () => {
  const plan = setStepMinutes(buildPlan(ANSWERS), 0, 'chords', 12);

  it('keeps the minutes of steps that stay and gives an added topic five', () => {
    const edited = setDayTopics(plan, 0, ['triads', 'chords']);
    expect(edited.days[0].steps).toEqual([
      { kind: 'warmup', minutes: 5 },
      { kind: 'rhythm', minutes: 5 },
      { kind: 'chords', minutes: 12 },
      { kind: 'triads', minutes: 5 },
      { kind: 'find', minutes: 4 },
    ]);
    expect(edited.days.slice(1)).toEqual(plan.days.slice(1));
  });

  it('refuses no topics and more than three', () => {
    expect(setDayTopics(plan, 0, [])).toBe(plan);
    expect(setDayTopics(plan, 0, ['caged', 'scales', '3nps', 'chords'])).toBe(plan);
  });
});

describe('setStepMinutes', () => {
  const minutesAfter = (minutes: number) =>
    setStepMinutes(buildPlan(ANSWERS), 2, 'warmup', minutes).days[1].steps[0].minutes;

  it('holds the length to 1-60 whole minutes', () => {
    expect([10, 0, -4, 61, 7.4, NaN].map(minutesAfter)).toEqual([10, 1, 1, 60, 7, 5]);
  });
});
