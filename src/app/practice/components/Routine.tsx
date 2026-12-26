import type { ReactNode } from 'react';
import { stepLabel } from '../labels';
import { TOPICS, type StepKind } from '../types';

interface RoutineStep {
  kind: StepKind;
  minutes: number;
  /** The exercise, when it is known */
  title?: string;
}

/** Topics in blue, from dark to light; the parts every day has in grey */
const TOPIC_COLORS = [
  'bg-blue-600 dark:bg-blue-500',
  'bg-blue-400 dark:bg-blue-400',
  'bg-blue-300 dark:bg-blue-200',
];
const FIXED_COLOR = 'bg-gray-300 dark:bg-gray-600';

function colorsOf(steps: readonly RoutineStep[]): string[] {
  const topics = steps.map(({ kind }) => kind).filter((kind) => TOPICS.some((t) => t === kind));
  return steps.map(({ kind }) => TOPIC_COLORS[topics.indexOf(kind)] ?? FIXED_COLOR);
}

/**
 * A day's steps in playing order, under a strip that gives each step a length in
 * proportion to its minutes.
 */
export default function Routine({
  steps,
  current,
  renderMinutes = ({ minutes }) => `${minutes} min`,
}: {
  steps: readonly RoutineStep[];
  /** Index of the step an open session is on */
  current?: number;
  renderMinutes?: (step: RoutineStep) => ReactNode;
}) {
  const colors = colorsOf(steps);
  return (
    <div>
      <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {steps.map(({ kind, minutes }, i) => (
          <span key={kind} className={colors[i]} style={{ flex: `${minutes} 0 0` }} />
        ))}
      </div>
      <ol className="mt-2 divide-y divide-gray-900/5 dark:divide-white/5">
        {steps.map((step, i) => (
          <li
            key={step.kind}
            aria-current={i === current ? 'step' : undefined}
            className="flex min-h-11 items-center gap-3 py-2"
          >
            <span
              aria-hidden="true"
              className={`size-2.5 shrink-0 rounded-full ${step.title ? 'mt-1.5 self-start' : ''} ${colors[i]}`}
            />
            <span className="min-w-0 flex-1 text-gray-900 dark:text-gray-100">
              {step.title ?? stepLabel(step.kind)}
              {step.title && (
                <span className="block text-sm text-gray-600 dark:text-gray-400">
                  {stepLabel(step.kind)}
                </span>
              )}
            </span>
            {i === current && (
              <span className="rounded-md bg-blue-600 px-2 py-0.5 text-xs font-medium text-white">
                Now
              </span>
            )}
            <span className="shrink-0 text-sm tabular-nums text-gray-600 dark:text-gray-400">
              {renderMinutes(step)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
