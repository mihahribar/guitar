import { Panel } from '@/shared/components/PageLayout';
import { subClass } from '@/systems/find-notes/constants/styles';
import { GOAL_CHOICES, joinLabels, LEARNER_CHOICES, minutesText, weekdayName } from '../labels';
import { dayMinutes } from '../plan';
import { useArrivalFocus } from '../useArrivalFocus';
import { dayTopics } from '../weekView';
import type { Plan } from '../types';
import { headingClass, mainButtonClass, plainButtonClass } from './styles';

/** The plan of an opened link, and the choice to use it or not */
export default function SharedPlan({
  plan,
  hasOwnPlan,
  takesFocus,
  onUse,
  onDecline,
}: {
  plan: Plan;
  hasOwnPlan: boolean;
  /** The learner came back here from the setup */
  takesFocus: boolean;
  onUse: () => void;
  /** Keeps the saved plan, or starts the setup when there is none */
  onDecline: () => void;
}) {
  const titleRef = useArrivalFocus(takesFocus);
  const { label, level } = LEARNER_CHOICES[plan.type];
  return (
    <div className="mx-auto max-w-xl">
      <Panel label="Plan from a link">
        <div>
          <h2 ref={titleRef} tabIndex={-1} className={headingClass}>
            This link has a practice plan
          </h2>
          <p className={`mt-1 ${subClass}`}>
            {hasOwnPlan
              ? 'It is different from yours. If you use it, it replaces your plan. Your finished days and minutes stay.'
              : 'Use it as it is, or answer five questions to make your own.'}
          </p>
        </div>

        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm text-gray-900 dark:text-gray-100">
          <dt className="text-gray-600 dark:text-gray-400">Made for</dt>
          <dd>
            {label}, {level.toLowerCase()}
          </dd>
          <dt className="text-gray-600 dark:text-gray-400">Goal</dt>
          <dd>{GOAL_CHOICES[plan.goal].label}</dd>
        </dl>

        <ul className="divide-y divide-gray-900/5 dark:divide-white/5">
          {plan.days.map((day) => (
            <li key={day.weekday} className="flex items-center gap-3 py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-gray-900 dark:text-gray-100">
                  {weekdayName(day.weekday)}
                </span>
                <span className={subClass}>{joinLabels(dayTopics(day))}</span>
              </span>
              <span className={`shrink-0 ${subClass}`}>{minutesText(dayMinutes(day))}</span>
            </li>
          ))}
        </ul>
        <p className={subClass}>Each day also has a warm-up, rhythm, and finding notes.</p>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onUse} className={mainButtonClass}>
            Use this plan
          </button>
          <button type="button" onClick={onDecline} className={plainButtonClass}>
            {hasOwnPlan ? 'Keep my plan' : 'Set up my own'}
          </button>
        </div>
      </Panel>
    </div>
  );
}
