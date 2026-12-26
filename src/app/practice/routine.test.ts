import { describe, expect, it } from 'vitest';
import { buildPlan } from './plan';
import { sessionSteps } from './routine';
import type { Exercise, Weekday } from './types';

const exercise = (title: string, labels: string[], rest: Partial<Exercise> = {}): Exercise => ({
  kind: 'caged',
  type: 'open',
  title: `${title} in {variant}`,
  instruction: 'Play {variant}, then {variant} again',
  page: 'caged',
  params: {},
  variants: labels.map((label) => ({ label, params: { key: label } })),
  ...rest,
});

const planOn = (weekdays: Weekday[]) =>
  buildPlan({ type: 'open', goal: 'songs', topics: ['caged'], weekdays, minutes: 15 });

/** Titles of the topic step on every practice day for `weeks` weeks from Monday 2026-12-07 */
function titles(weekdays: Weekday[], weeks: number, exercises: Exercise[]): string[] {
  const plan = planOn(weekdays);
  return Array.from({ length: weeks }, (_, week) =>
    plan.days.map((day) => {
      const date = new Date(2026, 11, 7 + week * 7 + day.weekday);
      return sessionSteps(plan, day, date, exercises)[0].title;
    })
  ).flat();
}

describe('sessionSteps', () => {
  it('fills in the variant and writes the link', () => {
    const plan = planOn([0]);
    const table = [
      exercise('Shapes', ['B♭'], {
        params: { q: 'minor' },
        variants: [{ label: 'B♭', params: { key: 'A#' } }],
      }),
      exercise('Other type', ['C'], { type: 'barre' }),
      exercise('Click', [''], {
        kind: 'warmup',
        page: 'metronome',
        title: 'Click',
        variants: [{ label: '', params: {} }],
      }),
    ];
    expect(sessionSteps(plan, plan.days[0], new Date(2026, 11, 26), table)).toEqual([
      expect.objectContaining({ kind: 'warmup', minutes: 3, page: 'metronome', search: '' }),
      {
        kind: 'caged',
        minutes: 7,
        title: 'Shapes in B♭',
        instruction: 'Play B♭, then B♭ again',
        page: 'caged',
        search: '?q=minor&key=A%23',
      },
    ]);
  });

  it('gives a routine the same exercises on any day of the week', () => {
    const plan = planOn([0, 3]);
    const table = [exercise('A', ['C', 'G']), exercise('B', ['C', 'G']), exercise('C', ['D'])];
    const on = (date: number) => sessionSteps(plan, plan.days[1], new Date(2026, 11, date), table);
    expect(on(21)).toEqual(on(27));
    expect(on(28)).not.toEqual(on(27));
  });

  it('uses only the exercises of the learner type', () => {
    const plan = planOn([0]);
    const table = [exercise('Barre', ['C'], { type: 'barre' }), exercise('Open', ['C'])];
    for (const date of [7, 14, 21, 28]) {
      const steps = sessionSteps(plan, plan.days[0], new Date(2026, 11, date), table);
      expect(steps.map((step) => step.title)).toEqual(['Open in C']);
    }
  });

  it('counts only the days that hold the topic', () => {
    // Four days with one topic each: CAGED on Monday and Friday, scales on Wednesday and Sunday
    const plan = buildPlan({
      type: 'open',
      goal: 'songs',
      topics: ['caged', 'scales'],
      weekdays: [0, 2, 4, 6],
      minutes: 15,
    });
    const table = ['A', 'B', 'C', 'D'].map((title) => exercise(title, ['C']));
    const played = [0, 1].flatMap((week) =>
      [plan.days[0], plan.days[2]].map((day) => {
        const date = new Date(2026, 11, 7 + week * 7 + day.weekday);
        return sessionSteps(plan, day, date, table)[0].title;
      })
    );
    expect(new Set(played).size).toBe(4);
  });

  // A count shared by exercise and variant would skip pairs when their lengths share a factor
  it.each<[number, number]>([
    [1, 2],
    [2, 2],
    [2, 3],
    [3, 2],
    [3, 4],
    [4, 6],
  ])('plays every one of %i exercises in every one of %i variants', (count, variantCount) => {
    const labels = ['C', 'D', 'E', 'F', 'G', 'A'].slice(0, variantCount);
    const table = Array.from({ length: count }, (_, i) => exercise(`Exercise ${i}`, labels));
    const pairs = count * variantCount;

    for (const weekdays of [[2], [0, 3], [0, 2, 4, 6]] as Weekday[][]) {
      const played = titles(weekdays, pairs, table);
      expect(new Set(played.slice(0, pairs)).size).toBe(pairs);
      played.slice(1).forEach((title, i) => expect(title).not.toBe(played[i]));
    }
  });
});
