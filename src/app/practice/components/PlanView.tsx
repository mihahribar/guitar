import { useCallback, useState } from 'react';
import Modal from '@/shared/components/Modal';
import { Panel } from '@/shared/components/PageLayout';
import { subClass } from '@/systems/find-notes/constants/styles';
import { nextPracticeDay, weekdayOf } from '../dates';
import { EXERCISES } from '../exercises';
import { GOAL_CHOICES, LEARNER_CHOICES, minutesText, weekdayName } from '../labels';
import { dayMinutes } from '../plan';
import { usePracticeSession } from '../practiceSessionContext';
import { sessionSteps } from '../routine';
import type { DayPlan, Plan, Weekday } from '../types';
import { useArrivalFocus } from '../useArrivalFocus';
import { useToday } from '../useToday';
import { isTomorrow, minutesThisWeek, weekRows } from '../weekView';
import Routine from './Routine';
import { headingClass, mainButtonClass, plainButtonClass, startButtonClass } from './styles';
import WeekDay, { DoneMark, RestDay } from './WeekDay';

/** The saved plan: today's routine to start or continue, then the week */
export default function PlanView({
  plan,
  isStored,
  takesFocus,
  onChange,
  onChangeSetup,
}: {
  plan: Plan;
  /** False when the browser refused to store the plan */
  isStored: boolean;
  /** The learner came here by a button on this page, which is now gone */
  takesFocus: boolean;
  onChange: (plan: Plan) => void;
  onChangeSetup: () => void;
}) {
  const today = useToday();
  const { session, isRunning, log, start, resume, goToStep } = usePracticeSession();
  const [openDay, setOpenDay] = useState<Weekday>();
  /** The day to start once the learner agrees to end the open session */
  const [pendingDay, setPendingDay] = useState<DayPlan>();
  const titleRef = useArrivalFocus(takesFocus);
  const closeDialog = useCallback(() => setPendingDay(undefined), []);

  const rows = weekRows(plan, today, log);
  const { day: todaysDay, isDone } = rows[weekdayOf(today)];
  const nextDay = nextPracticeDay(plan, today);
  const stepsOf = (day: DayPlan) => sessionSteps(plan, day, today, EXERCISES);

  const continueSession = () => {
    resume();
    goToStep();
  };

  const startDay = (day: DayPlan) => {
    if (session?.weekday === day.weekday) continueSession();
    else if (session) setPendingDay(day);
    else start(stepsOf(day), day.weekday);
  };

  const nextDayText = `Your next practice day is ${
    isTomorrow(nextDay.weekday, today) ? 'tomorrow, ' : ''
  }${weekdayName(nextDay.weekday)}.`;

  return (
    <div className="mx-auto grid max-w-xl items-start gap-6 lg:max-w-5xl lg:grid-cols-2">
      {!isStored && (
        <p role="status" className="text-sm text-gray-900 lg:col-span-2 dark:text-gray-100">
          This browser could not save your plan, so use the Share button to keep a link to it.
        </p>
      )}
      <Panel label="Today">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h2 ref={titleRef} tabIndex={-1} className={headingClass}>
              Today, {weekdayName(weekdayOf(today))}
            </h2>
            {isDone && <DoneMark label="Done for today" />}
          </div>
          <p className={`mt-1 ${subClass}`}>
            {session
              ? `${isRunning ? 'You are' : 'Your session is paused'} on step ${session.index + 1} of ${session.steps.length} of ${weekdayName(session.weekday)}'s routine.`
              : todaysDay
                ? minutesText(dayMinutes(todaysDay))
                : `${isDone ? '' : 'Rest day, nothing is planned. '}${nextDayText}`}
          </p>
        </div>

        {session ? (
          <>
            <Routine steps={session.steps} current={session.index} />
            <button type="button" onClick={continueSession} className={startButtonClass}>
              Continue
            </button>
          </>
        ) : todaysDay ? (
          <>
            <Routine steps={stepsOf(todaysDay)} />
            {isDone ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <button
                  type="button"
                  onClick={() => startDay(todaysDay)}
                  className={plainButtonClass}
                >
                  Practice again
                </button>
                <p className={subClass}>{nextDayText}</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => startDay(todaysDay)}
                className={startButtonClass}
              >
                Start practice
              </button>
            )}
          </>
        ) : (
          <div>
            <p className={`mb-3 ${subClass}`}>
              {isDone ? 'Want to play more? Start' : 'If you want to play anyway, start'}{' '}
              {weekdayName(nextDay.weekday)}&apos;s routine now, or open any day of the week and
              start it from there.
            </p>
            <button type="button" onClick={() => startDay(nextDay)} className={plainButtonClass}>
              Start {weekdayName(nextDay.weekday)}&apos;s routine
            </button>
          </div>
        )}
      </Panel>

      <div className="lg:pt-6">
        <section aria-labelledby="practice-week">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="practice-week" className={headingClass}>
              This week
            </h2>
            <p className={subClass}>
              {minutesText(minutesThisWeek(log, session, today))} practiced
            </p>
          </div>
          <ul className="mt-2 divide-y divide-gray-900/10 dark:divide-white/10">
            {rows.map(({ weekday, day, isToday, isDone: dayDone }) => (
              <li key={weekday}>
                {day ? (
                  <WeekDay
                    plan={plan}
                    day={day}
                    steps={stepsOf(day)}
                    isToday={isToday}
                    isDone={dayDone}
                    isOpen={openDay === weekday}
                    isInSession={session?.weekday === weekday}
                    onToggle={() => setOpenDay(openDay === weekday ? undefined : weekday)}
                    onStart={() => startDay(day)}
                    onChange={onChange}
                  />
                ) : (
                  <RestDay weekday={weekday} isToday={isToday} isDone={dayDone} />
                )}
              </li>
            ))}
          </ul>
        </section>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-900/10 pt-4 dark:border-white/10">
          <p className={subClass}>
            {LEARNER_CHOICES[plan.type].label}, {LEARNER_CHOICES[plan.type].level.toLowerCase()}
            <br />
            Goal: {GOAL_CHOICES[plan.goal].label.toLowerCase()}
          </p>
          <button
            type="button"
            onClick={onChangeSetup}
            className={`${plainButtonClass} whitespace-nowrap`}
          >
            Change setup
          </button>
        </div>
      </div>

      <Modal isOpen={pendingDay !== undefined} onClose={closeDialog} title="End your open session?">
        {pendingDay && (
          <div className="space-y-4 p-4">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              You have a session open. Starting {weekdayName(pendingDay.weekday)}&apos;s routine
              ends it. The minutes you practiced still count.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={closeDialog} className={mainButtonClass}>
                Keep my session
              </button>
              <button
                type="button"
                onClick={() => start(stepsOf(pendingDay), pendingDay.weekday)}
                className={plainButtonClass}
              >
                Start {weekdayName(pendingDay.weekday)}&apos;s routine
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
