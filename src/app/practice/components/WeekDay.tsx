import { useId, useState } from 'react';
import PillSelect from '@/shared/components/PillSelect';
import { subClass } from '@/systems/find-notes/constants/styles';
import { joinLabels, stepLabel, weekdayName } from '../labels';
import {
  dayMinutes,
  MAX_DAY_TOPICS,
  MAX_STEP_MINUTES,
  MIN_STEP_MINUTES,
  setDayTopics,
  setStepMinutes,
} from '../plan';
import { toggle } from '../setup';
import { TOPICS, type DayPlan, type Plan, type SessionStep, type Weekday } from '../types';
import { dayTopics } from '../weekView';
import Routine from './Routine';
import { choiceClass, inputClass, plainButtonClass } from './styles';

const MINUTE_OPTIONS = Array.from({ length: MAX_STEP_MINUTES - MIN_STEP_MINUTES + 1 }, (_, i) => ({
  value: MIN_STEP_MINUTES + i,
  label: `${MIN_STEP_MINUTES + i} min`,
}));

export function DoneMark({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-green-700 dark:text-green-400">
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" aria-hidden>
        <path d="M3 8.5l3.5 3.5L13 4.5" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {label}
    </span>
  );
}

function DayName({ weekday, isToday }: { weekday: Weekday; isToday: boolean }) {
  return (
    <span className="font-medium text-gray-900 dark:text-gray-100">
      {weekdayName(weekday)}{' '}
      {isToday && (
        <span className="ml-1 rounded-md bg-gray-900 px-1.5 py-0.5 text-xs text-white dark:bg-gray-100 dark:text-gray-900">
          Today
        </span>
      )}
    </span>
  );
}

const rowClass = 'flex min-h-14 w-full items-center gap-3 py-2 text-left';

/** A day of the week without practice */
export function RestDay({
  weekday,
  isToday,
  isDone,
}: {
  weekday: Weekday;
  isToday: boolean;
  isDone: boolean;
}) {
  return (
    <div className={rowClass}>
      <h3 className="min-w-0 flex-1">
        <DayName weekday={weekday} isToday={isToday} />
      </h3>
      {isDone && <DoneMark label="Done" />}
      <span className="pr-8 text-sm text-gray-500 dark:text-gray-400">Rest</span>
    </div>
  );
}

/** A practice day: a row that opens to its steps, which can be started and edited */
export default function WeekDay({
  plan,
  day,
  steps,
  isToday,
  isDone,
  isOpen,
  isInSession,
  onToggle,
  onStart,
  onChange,
}: {
  plan: Plan;
  day: DayPlan;
  /** The day's exercises, when it is started now */
  steps: SessionStep[];
  isToday: boolean;
  isDone: boolean;
  isOpen: boolean;
  /** The open session plays this day's routine */
  isInSession: boolean;
  onToggle: () => void;
  onStart: () => void;
  onChange: (plan: Plan) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const panelId = useId();
  const { weekday } = day;
  const name = weekdayName(weekday);
  const topics = dayTopics(day);

  return (
    <div>
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className={`${rowClass} cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`}
        >
          <span className="min-w-0 flex-1">
            <DayName weekday={weekday} isToday={isToday} />
            <span className={`block ${subClass}`}>{joinLabels(topics)}</span>
          </span>
          {isDone && <DoneMark label="Done" />}
          <span className={`shrink-0 tabular-nums ${subClass}`}>{dayMinutes(day)} min</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
            className={`size-5 shrink-0 text-gray-500 dark:text-gray-400 ${isOpen ? 'rotate-180' : ''}`}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>
      </h3>

      <div id={panelId} hidden={!isOpen} className="pt-1 pb-5">
        <Routine
          steps={steps}
          renderMinutes={
            isEditing
              ? ({ kind, minutes }) => (
                  <PillSelect
                    ariaLabel={`${stepLabel(kind)} minutes on ${name}`}
                    value={minutes}
                    options={MINUTE_OPTIONS}
                    onChange={(value) => onChange(setStepMinutes(plan, weekday, kind, value))}
                  />
                )
              : undefined
          }
        />

        {isEditing && (
          <fieldset className="mt-4">
            <legend className="text-sm font-medium text-gray-900 dark:text-gray-100">
              Topics on {name}
            </legend>
            <p className={subClass}>Choose one to three.</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {TOPICS.map((topic) => {
                const checked = topics.includes(topic);
                // Stays in the tab order, so focus is not lost when the limit is reached
                const blocked = checked ? topics.length === 1 : topics.length === MAX_DAY_TOPICS;
                return (
                  <label
                    key={topic}
                    className={`${choiceClass} min-h-11 items-center gap-2 px-3 text-sm text-gray-900 dark:text-gray-100 ${blocked && !checked ? 'opacity-50' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      aria-disabled={blocked}
                      onChange={() => {
                        if (!blocked) onChange(setDayTopics(plan, weekday, toggle(topics, topic)));
                      }}
                      className={inputClass}
                    />
                    {stepLabel(topic)}
                  </label>
                );
              })}
            </div>
            {isInSession && (
              <p className={`mt-3 ${subClass}`}>
                Your open session keeps its steps. Changes apply the next time you start this day.
              </p>
            )}
          </fieldset>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={onStart} className={plainButtonClass}>
            {isInSession ? 'Continue' : `Start ${name}'s routine`}
          </button>
          <button
            type="button"
            onClick={() => setIsEditing((value) => !value)}
            aria-label={isEditing ? `Finish changing ${name}` : `Change ${name}`}
            className={plainButtonClass}
          >
            {isEditing ? 'Done changing' : 'Change this day'}
          </button>
        </div>
      </div>
    </div>
  );
}
