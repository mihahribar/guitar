/** Chooses the exercises for a day's routine */

import { weekNumber } from './dates';
import type { DayPlan, Exercise, Plan, SessionStep, StepKind } from './types';

/**
 * How many times the plan has scheduled this kind before `day` in the week of
 * `date`. It grows by one per scheduled day, so a topic on one weekday still
 * moves on every week.
 */
function timesScheduled(plan: Plan, day: DayPlan, date: Date, kind: StepKind): number {
  const days = plan.days.filter(({ steps }) => steps.some((step) => step.kind === kind));
  const rank = days.findIndex(({ weekday }) => weekday === day.weekday);
  return weekNumber(date) * days.length + rank;
}

/**
 * The steps of `day`, a day of `plan`, when started on `date`. The same day and
 * week always give the same exercises.
 */
export function sessionSteps(
  plan: Plan,
  day: DayPlan,
  date: Date,
  exercises: readonly Exercise[]
): SessionStep[] {
  return day.steps.flatMap(({ kind, minutes }): SessionStep[] => {
    const list = exercises.filter((entry) => entry.kind === kind && entry.type === plan.type);
    if (list.length === 0) return [];

    const count = timesScheduled(plan, day, date, kind);
    const turn = count % list.length;
    const round = Math.floor(count / list.length);
    const { title, instruction, page, params, variants } = list[turn];
    // Counting rounds, not days, brings every exercise to every one of its variants
    const variant = variants[(round + turn) % variants.length];
    const query = new URLSearchParams({ ...params, ...variant.params }).toString();
    return [
      {
        kind,
        minutes,
        title: title.replaceAll('{variant}', variant.label),
        instruction: instruction.replaceAll('{variant}', variant.label),
        page,
        search: query ? `?${query}` : '',
      },
    ];
  });
}
