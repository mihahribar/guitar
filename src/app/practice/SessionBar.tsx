import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  primaryButtonClass,
  quietButtonClass,
  subClass,
} from '@/systems/find-notes/constants/styles';
import { clock } from '@/systems/find-notes/hooks/useSeconds';
import { usePracticeSession, useRemainingMs } from './practiceSessionContext';
import type { PracticeSession } from './types';

/** A button that is not the main action right now */
const plainButtonClass =
  'inline-flex items-center rounded-lg bg-gray-100 px-3 py-2 sm:px-4 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

/**
 * The open practice session: what to play now, the time left and the way on.
 * It stays at the top of the page on a wide screen and at the bottom on a phone,
 * where it takes its own space, so the end of a page can scroll clear of it.
 */
export default function SessionBar() {
  const { session } = usePracticeSession();
  return session ? <OpenSession session={session} /> : null;
}

function OpenSession({ session }: { session: PracticeSession }) {
  const { isRunning, stepsOpened, atStep, pause, resume, next, back, goToStep, finish, end } =
    usePracticeSession();
  const seconds = Math.ceil(useRemainingMs() / 1000);
  const [confirming, setConfirming] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const instructionId = useId();

  const step = session.steps[session.index];
  const isLast = session.index === session.steps.length - 1;
  const timeUp = seconds <= 0;

  // A new step moves focus off the button: a screen reader reads the title, and
  // Space goes to the page's own shortcut instead of pressing Next again
  useEffect(() => {
    if (stepsOpened > 0) titleRef.current?.focus({ preventScroll: true });
  }, [stepsOpened]);

  // The button goes away when the time is up. The cleanup runs while it still has focus
  const pauseRef = useCallback((button: HTMLButtonElement) => {
    return () => {
      if (button === document.activeElement) titleRef.current?.focus({ preventScroll: true });
    };
  }, []);

  const keepGoing = () => {
    setConfirming(false);
    titleRef.current?.focus({ preventScroll: true });
  };

  return (
    <section
      aria-label="Practice session"
      data-session-bar
      className="sticky bottom-0 z-40 order-last flex flex-col gap-x-6 gap-y-2 border-t border-gray-200 bg-white px-4 py-2.5 md:top-0 md:bottom-auto md:order-none md:border-t-0 md:border-b md:px-6 lg:flex-row lg:items-center dark:border-gray-700 dark:bg-gray-900"
    >
      <div className="min-w-0 lg:flex-1">
        <h2
          ref={titleRef}
          tabIndex={-1}
          aria-describedby={instructionId}
          className="mr-24 rounded text-base font-medium text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:mr-0 dark:text-gray-100"
        >
          <span className="mr-1 text-sm font-normal tabular-nums text-gray-500 dark:text-gray-400">
            {session.index + 1} of {session.steps.length}
          </span>{' '}
          {step.title}
        </h2>
        <p id={instructionId} className={subClass}>
          {step.instruction}
        </p>
        {!atStep && (
          <button
            type="button"
            onClick={goToStep}
            className="cursor-pointer rounded py-1 text-sm font-medium text-blue-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400"
          >
            Back to step
          </button>
        )}
      </div>

      <div className="absolute top-2.5 right-4 text-right md:right-6 lg:static lg:min-w-20">
        {/* Only the end is announced, not each second */}
        <span role="status" className="text-sm font-medium text-gray-900 dark:text-gray-100">
          {timeUp && "Time's up"}
        </span>
        {!timeUp && (
          <span
            role="timer"
            className={`text-lg leading-6 font-medium tabular-nums lg:text-2xl lg:leading-8 ${isRunning ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}
          >
            <span className="sr-only">Time left </span>
            {clock(seconds)}
          </span>
        )}
      </div>

      {confirming ? (
        <div
          key="confirm"
          role="group"
          aria-label="End session?"
          // Keys pressed here answer the question and are not page shortcuts
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === 'Escape') keepGoing();
          }}
          className="flex items-center gap-2"
        >
          <span className="mr-auto text-sm text-gray-900 lg:mr-2 dark:text-gray-100">
            End session?
          </span>
          <button type="button" onClick={end} className={plainButtonClass}>
            End
          </button>
          <button type="button" autoFocus onClick={keepGoing} className={primaryButtonClass}>
            Keep going
          </button>
        </div>
      ) : (
        <div key="controls" className="flex items-center gap-2">
          <button
            type="button"
            onClick={back}
            disabled={session.index === 0}
            className={`${plainButtonClass} disabled:cursor-default disabled:opacity-40`}
          >
            Back
          </button>
          {!timeUp && (
            <button
              ref={pauseRef}
              type="button"
              onClick={isRunning ? pause : resume}
              className={isRunning ? plainButtonClass : primaryButtonClass}
            >
              {isRunning ? 'Pause' : 'Resume'}
            </button>
          )}
          <button
            type="button"
            onClick={isLast ? finish : next}
            className={timeUp ? primaryButtonClass : plainButtonClass}
          >
            {isLast ? 'Finish' : 'Next'}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label="End session"
            className={`${quietButtonClass} ml-auto whitespace-nowrap`}
          >
            <span>
              End<span className="max-[379px]:sr-only"> session</span>
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
