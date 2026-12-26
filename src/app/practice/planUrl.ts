/**
 * The practice plan as link params, e.g. `mon=warmup.5,rhythm.5,caged.8,scales.8,find.4`
 *
 * Every day is written in full, so a later change to `buildPlan` never alters a
 * link already sent. The stored plan uses the same format.
 */

import { parseEnum, parseInteger, parseList } from '@/shared/utils/urlParams';
import {
  ADDED_TOPIC_MINUTES,
  DAY_SPLITS,
  MAX_DAY_TOPICS,
  MAX_STEP_MINUTES,
  MIN_STEP_MINUTES,
  sortTopics,
  STEP_KINDS,
} from './plan';
import {
  GOALS,
  LEARNER_TYPES,
  SESSION_LENGTHS,
  TOPICS,
  WEEKDAYS,
  type DayPlan,
  type Plan,
  type PlanStep,
  type SessionLength,
  type StepKind,
  type Weekday,
} from './types';

export function encodePlan(plan: Plan): URLSearchParams {
  const params = new URLSearchParams({
    type: plan.type,
    goal: plan.goal,
    topics: plan.topics.join(','),
    min: String(plan.minutes),
  });
  for (const day of plan.days) {
    const steps = day.steps.map((step) => `${step.kind}.${step.minutes}`);
    params.set(WEEKDAYS[day.weekday], steps.join(','));
  }
  return params;
}

const parseTopic = (value: string) => parseEnum(value, TOPICS);

/** A day's steps in playing order, or `undefined` when it has no known topic */
function decodeSteps(value: string | null, length: SessionLength): PlanStep[] | undefined {
  /** Minutes by step kind as linked; the first entry of a kind wins */
  const linked = new Map<StepKind, number | undefined>();
  for (const entry of value?.split(',') ?? []) {
    const [name, minutes = ''] = entry.trim().split('.');
    const kind = parseEnum(name, STEP_KINDS);
    if (kind && !linked.has(kind)) {
      linked.set(kind, parseInteger(minutes, MIN_STEP_MINUTES, MAX_STEP_MINUTES));
    }
  }

  const topics = sortTopics(
    [...linked.keys()].flatMap((kind) => parseTopic(kind) ?? []).slice(0, MAX_DAY_TOPICS)
  );
  if (topics.length === 0) return undefined;

  const split = DAY_SPLITS[length];
  return [
    { kind: 'warmup', minutes: linked.get('warmup') ?? split.warmup },
    { kind: 'rhythm', minutes: linked.get('rhythm') ?? split.rhythm },
    ...topics.map((kind) => ({ kind, minutes: linked.get(kind) ?? ADDED_TOPIC_MINUTES })),
    { kind: 'find', minutes: linked.get('find') ?? split.find },
  ];
}

/** The plan in a link, or `undefined` when no day of it can be read */
export function decodePlan(params: URLSearchParams): Plan | undefined {
  const minutes = parseEnum(params.get('min'), SESSION_LENGTHS) ?? 30;
  const days = WEEKDAYS.flatMap((name, weekday): DayPlan[] => {
    const steps = decodeSteps(params.get(name), minutes);
    return steps ? [{ weekday: weekday as Weekday, steps }] : [];
  });
  if (days.length === 0) return undefined;

  return {
    type: parseEnum(params.get('type'), LEARNER_TYPES) ?? 'open',
    goal: parseEnum(params.get('goal'), GOALS) ?? 'songs',
    topics: sortTopics(
      parseList(params.get('topics'), parseTopic) ??
        days.flatMap((day) => day.steps.flatMap((step) => parseTopic(step.kind) ?? []))
    ),
    minutes,
    days,
  };
}
