import { describe, expect, it } from 'vitest';
import { buildPlan } from './plan';
import {
  presetOf,
  setProfile,
  startSetup,
  suggestTopics,
  toggleTopic,
  toggleWeekday,
  topicsWithoutRoom,
} from './setup';

describe('setup answers', () => {
  it('lets untouched topics follow the type and the goal', () => {
    const state = setProfile(startSetup(), { type: 'shredder', goal: 'solos' });
    expect(state.answers.topics).toEqual(['scales', '3nps', 'arpeggios']);
  });

  it('keeps topics the learner changed, until they ask for the suggestion', () => {
    const own = setProfile(toggleTopic(startSetup(), 'triads'), { goal: 'solos' });
    expect(own.answers.topics).toEqual(['caged', 'chords', 'triads']);
    const suggested = suggestTopics(own);
    expect(suggested.answers.topics).toEqual(['caged', 'scales']);
    expect(setProfile(suggested, { goal: 'neck' }).answers.topics).toEqual(['caged', 'triads']);
  });

  it('starts again from a plan and counts its unusual topics as chosen', () => {
    const answers = {
      type: 'barre',
      goal: 'songs',
      topics: ['triads'],
      weekdays: [1, 5],
      minutes: 45,
    } as const;
    const state = startSetup(
      buildPlan({ ...answers, topics: [...answers.topics], weekdays: [...answers.weekdays] })
    );
    expect(state.answers).toEqual(answers);
    expect(setProfile(state, { type: 'open' }).answers.topics).toEqual(['triads']);
  });

  it('names the preset the days match', () => {
    expect(presetOf([0, 1, 2, 3, 4, 5, 6])).toBe('daily');
    expect(presetOf(toggleWeekday([0, 2, 6], 4))).toBe('alternate');
    expect(presetOf([])).toBe('own');
  });

  it('finds the topics a short week has no time for', () => {
    const { answers } = startSetup();
    const chosen = { ...answers, topics: ['caged', 'scales', 'chords'] as typeof answers.topics };
    expect(topicsWithoutRoom({ ...chosen, minutes: 15, weekdays: [0, 3] })).toEqual(['chords']);
    expect(topicsWithoutRoom({ ...chosen, minutes: 60, weekdays: [0] })).toEqual([]);
  });
});
