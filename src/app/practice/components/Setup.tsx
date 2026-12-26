import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Panel } from '@/shared/components/PageLayout';
import { quietButtonClass, subClass } from '@/systems/find-notes/constants/styles';
import {
  GOAL_CHOICES,
  joinLabels,
  LEARNER_CHOICES,
  stepLabel,
  TOPIC_DESCRIPTIONS,
  weekdayName,
} from '../labels';
import { buildPlan } from '../plan';
import {
  DAILY,
  EVERY_OTHER_DAY,
  hasSuggestedTopics,
  presetOf,
  setProfile,
  startSetup,
  suggestTopics,
  toggleTopic,
  toggleWeekday,
  topicsWithoutRoom,
} from '../setup';
import {
  GOALS,
  LEARNER_TYPES,
  SESSION_LENGTHS,
  TOPICS,
  type Plan,
  type SetupAnswers,
} from '../types';
import Routine from './Routine';
import { choiceClass, headingClass, inputClass, mainButtonClass, plainButtonClass } from './styles';

function Choice({
  type,
  name,
  label,
  aside,
  description,
  checked,
  onChange,
}: {
  type: 'radio' | 'checkbox';
  name: string;
  label: string;
  /** Plain text beside the label */
  aside?: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
}) {
  const id = useId();
  return (
    <label className={`${choiceClass} min-h-11 items-start gap-3 px-3 py-2.5`}>
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        aria-labelledby={`${id}-label`}
        aria-describedby={description && `${id}-description`}
        className={`${inputClass} mt-1`}
      />
      <span className="min-w-0">
        <span id={`${id}-label`} className="font-medium text-gray-900 dark:text-gray-100">
          {label}{' '}
          {aside && (
            <span className="ml-1 text-sm font-normal text-gray-600 dark:text-gray-400">
              {aside}
            </span>
          )}
        </span>
        {description && (
          <span id={`${id}-description`} className={`block ${subClass}`}>
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

interface Question {
  title: string;
  hint: string;
  body: ReactNode;
  /** What is missing, when the question has no valid answer yet */
  problem?: string;
}

/**
 * The five setup questions, one at a time. Run again from a plan it is filled in
 * with that plan's answers.
 */
export default function Setup({
  plan,
  onCreate,
  onCancel,
}: {
  /** The plan being replaced */
  plan?: Plan;
  onCreate: (plan: Plan) => void;
  /** Left out when there is nothing to go back to */
  onCancel?: () => void;
}) {
  const [state, setState] = useState(() => startSetup(plan));
  const [step, setStep] = useState(0);
  // A learner who opened the setup by a button is moved to it; a page load moves nobody
  const [moves, setMoves] = useState(onCancel ? 1 : 0);
  const [showProblem, setShowProblem] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const hintId = useId();

  useEffect(() => {
    if (moves > 0) titleRef.current?.focus();
  }, [moves]);

  const { answers } = state;
  const change = (changes: Partial<SetupAnswers>) =>
    setState((last) => ({ ...last, answers: { ...last.answers, ...changes } }));

  const questions: Question[] = [
    {
      title: 'What kind of player are you?',
      hint: 'This sets how hard the exercises are. You can change it later.',
      body: LEARNER_TYPES.map((type) => (
        <Choice
          key={type}
          type="radio"
          name="type"
          label={LEARNER_CHOICES[type].label}
          aside={LEARNER_CHOICES[type].level}
          description={LEARNER_CHOICES[type].description}
          checked={answers.type === type}
          onChange={() => setState((last) => setProfile(last, { type }))}
        />
      )),
    },
    {
      title: 'What do you want to do most?',
      hint: 'We suggest topics that fit.',
      body: GOALS.map((goal) => (
        <Choice
          key={goal}
          type="radio"
          name="goal"
          {...GOAL_CHOICES[goal]}
          checked={answers.goal === goal}
          onChange={() => setState((last) => setProfile(last, { goal }))}
        />
      )),
    },
    {
      title: 'Which topics do you want to practice?',
      hint: hasSuggestedTopics(answers)
        ? 'These suit your goal. Add or remove any you like.'
        : 'This is your own choice of topics.',
      problem: answers.topics.length === 0 ? 'Choose at least one topic.' : undefined,
      body: (
        <>
          {TOPICS.map((topic) => (
            <Choice
              key={topic}
              type="checkbox"
              name="topics"
              label={stepLabel(topic)}
              description={TOPIC_DESCRIPTIONS[topic]}
              checked={answers.topics.includes(topic)}
              onChange={() => setState((last) => toggleTopic(last, topic))}
            />
          ))}
          {!hasSuggestedTopics(answers) && (
            <button
              type="button"
              onClick={() => {
                setState(suggestTopics);
                // This button goes away, so focus returns to the question
                setMoves((count) => count + 1);
              }}
              className={`${plainButtonClass} justify-self-start`}
            >
              Use the suggested topics
            </button>
          )}
        </>
      ),
    },
    {
      title: 'Which days do you want to practice?',
      hint: 'Pick a pattern, or choose the days yourself.',
      problem: answers.weekdays.length === 0 ? 'Choose at least one day.' : undefined,
      body: (
        <>
          <div role="group" aria-label="Patterns" className="grid grid-cols-2 gap-2">
            {(
              [
                ['daily', 'Daily', DAILY],
                ['alternate', 'Every other day', EVERY_OTHER_DAY],
              ] as const
            ).map(([preset, label, weekdays]) => {
              const active = presetOf(answers.weekdays) === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={active}
                  onClick={() => change({ weekdays: [...weekdays] })}
                  className={`${plainButtonClass} ${active ? 'ring-2 ring-blue-500 dark:ring-blue-500' : ''}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {DAILY.map((weekday) => (
              <label
                key={weekday}
                className={`${choiceClass} min-h-14 flex-col items-center justify-center gap-1.5 py-2 text-xs text-gray-900 sm:text-sm dark:text-gray-100`}
              >
                <span aria-hidden="true">{weekdayName(weekday).slice(0, 3)}</span>
                <input
                  type="checkbox"
                  name="weekdays"
                  aria-label={weekdayName(weekday)}
                  checked={answers.weekdays.includes(weekday)}
                  onChange={() =>
                    setState((last) => ({
                      ...last,
                      answers: {
                        ...last.answers,
                        weekdays: toggleWeekday(last.answers.weekdays, weekday),
                      },
                    }))
                  }
                  className={inputClass}
                />
              </label>
            ))}
          </div>
        </>
      ),
    },
    {
      title: 'How long do you want to practice each day?',
      hint: 'You can change the minutes of any single day later.',
      body: (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SESSION_LENGTHS.map((minutes) => (
              <Choice
                key={minutes}
                type="radio"
                name="minutes"
                label={`${minutes} min`}
                checked={answers.minutes === minutes}
                onChange={() => change({ minutes })}
              />
            ))}
          </div>
          <LengthPreview answers={answers} />
        </>
      ),
    },
  ];

  const { title, hint, body, problem } = questions[step];
  const isLast = step === questions.length - 1;

  const goTo = (next: number) => {
    setStep(next);
    setMoves((count) => count + 1);
    setShowProblem(false);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (problem) setShowProblem(true);
    else if (isLast) onCreate(buildPlan(answers));
    else goTo(step + 1);
  };

  return (
    <div className="mx-auto max-w-xl">
      {plan && (
        <p className={`mb-4 ${subClass}`}>
          Your new plan replaces the one you have, with any changes you made to single days. Your
          finished days and minutes stay.
        </p>
      )}
      <Panel label="Set up your practice">
        <form ref={formRef} onSubmit={submit} className="space-y-6">
          <fieldset key={step} aria-describedby={hintId}>
            <legend className="w-full">
              <span className={`block ${subClass}`}>
                {step + 1} of {questions.length}
              </span>
              <h2
                ref={titleRef}
                tabIndex={-1}
                // Enter goes on from the question itself, as it does from an answer
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.repeat) formRef.current?.requestSubmit();
                }}
                className={`mt-1 ${headingClass}`}
              >
                {title}
              </h2>
            </legend>
            <p id={hintId} className={`mt-1 ${subClass}`}>
              {hint}
            </p>
            <div className="mt-4 grid gap-2">{body}</div>
          </fieldset>

          <p
            role="alert"
            className="text-sm font-medium text-red-700 empty:hidden dark:text-red-400"
          >
            {showProblem && problem}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {step > 0 && (
              <button type="button" onClick={() => goTo(step - 1)} className={plainButtonClass}>
                Back
              </button>
            )}
            <button type="submit" className={mainButtonClass}>
              {isLast ? (plan ? 'Replace my plan' : 'Create my plan') : 'Next'}
            </button>
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className={`${quietButtonClass} ml-auto min-h-11`}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </Panel>
    </div>
  );
}

/** How a day of the chosen length divides, and the topics that get no time at all */
function LengthPreview({ answers }: { answers: SetupAnswers }) {
  const left = topicsWithoutRoom(answers);
  return (
    <div className="mt-4">
      <h3 className="mb-3 text-sm font-medium text-gray-900 dark:text-gray-100">
        Your first day, {weekdayName(answers.weekdays[0])}
      </h3>
      <Routine steps={buildPlan(answers).days[0].steps} />
      <p role="status" className="mt-3 text-sm text-gray-900 empty:hidden dark:text-gray-100">
        {left.length > 0 &&
          `Your week has no room for ${joinLabels(left)}. To fit everything in, practice longer, add a day, or choose fewer topics.`}
      </p>
    </div>
  );
}
