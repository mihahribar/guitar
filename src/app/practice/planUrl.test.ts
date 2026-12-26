import { describe, expect, it } from 'vitest';
import { buildPlan, setDayTopics, setStepMinutes } from './plan';
import { decodePlan, encodePlan } from './planUrl';
import { GOALS, LEARNER_TYPES, SESSION_LENGTHS, TOPICS } from './types';

const decode = (query: string) => decodePlan(new URLSearchParams(query));
const stepsOf = (query: string) =>
  decode(query)?.days[0].steps.map((step) => `${step.kind}.${step.minutes}`);

describe('encodePlan', () => {
  it('writes every day in full', () => {
    const plan = buildPlan({
      type: 'open',
      goal: 'solos',
      topics: ['caged', 'scales'],
      weekdays: [0, 6],
      minutes: 30,
    });
    expect(Object.fromEntries(encodePlan(plan))).toEqual({
      type: 'open',
      goal: 'solos',
      topics: 'caged,scales',
      min: '30',
      mon: 'warmup.5,rhythm.5,caged.8,scales.8,find.4',
      sun: 'warmup.5,rhythm.5,caged.8,scales.8,find.4',
    });
  });

  it('round-trips built and edited plans', () => {
    for (const type of LEARNER_TYPES) {
      for (const goal of GOALS) {
        for (const minutes of SESSION_LENGTHS) {
          const built = buildPlan({
            type,
            goal,
            topics: [...TOPICS],
            weekdays: [1, 3, 5],
            minutes,
          });
          const edited = setStepMinutes(setDayTopics(built, 3, ['triads']), 5, 'find', 60);
          for (const plan of [built, edited]) {
            expect(decode(encodePlan(plan).toString())).toEqual(plan);
          }
        }
      }
    }
  });
});

describe('decodePlan', () => {
  it('has no plan without a valid day', () => {
    for (const query of [
      '',
      'type=open&goal=songs&topics=caged&min=30',
      'mon=',
      'mon=warmup.5,rhythm.5,find.4',
      'mon=polka.5&funday=caged.5',
      'mon=%E0%A4%A',
    ]) {
      expect(decode(query), query).toBeUndefined();
    }
  });

  it('falls back to defaults for unknown settings', () => {
    expect(decode('type=pro&goal=fame&topics=polka&min=31&tue=scales.9,caged.9')).toMatchObject({
      type: 'open',
      goal: 'songs',
      topics: ['caged', 'scales'],
      minutes: 30,
      days: [{ weekday: 1 }],
    });
  });

  it('orders the steps and fills missing fixed ones from the session length', () => {
    expect(stepsOf('min=60&mon=find.4,scales.9,caged.7')).toEqual([
      'warmup.8',
      'rhythm.8',
      'caged.7',
      'scales.9',
      'find.4',
    ]);
  });

  it('drops unknown and repeated steps and any topic past the third', () => {
    expect(
      stepsOf('mon=triads.6,polka.5,triads.9,warmup.2,warmup.9,chords.3,3nps.4,caged.5')
    ).toEqual(['warmup.2', 'rhythm.5', '3nps.4', 'chords.3', 'triads.6', 'find.4']);
  });

  it('holds minutes to 1-60 and replaces unreadable ones', () => {
    expect(stepsOf('mon=warmup.0,rhythm.x,caged.999,scales,chords.2e1,find.-3')).toEqual([
      'warmup.1',
      'rhythm.5',
      'caged.60',
      'scales.5',
      'chords.5',
      'find.1',
    ]);
  });
});
