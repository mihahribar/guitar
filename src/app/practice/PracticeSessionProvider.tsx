import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useNavigation } from '../navigation/navigationContext';
import { pathForPage } from '../navigation/pages';
import { playChime, unlockChime } from './chime';
import { PracticeSessionContext, type PracticeSessionContextType } from './practiceSessionContext';
import { createSessionStore } from './sessionStore';
import type { PracticeSession } from './types';

/** The link `navigateTo` opens for the current step */
function stepLink({ steps, index }: PracticeSession): string {
  return `${pathForPage(steps[index].page)}${steps[index].search}`;
}

/** The session bar and the button just pressed go away, and focus with them */
const focusMain = () => document.querySelector('main')?.focus({ preventScroll: true });

/** Holds the practice session for the whole app, and opens each step's page */
export function PracticeSessionProvider({ children }: { children: ReactNode }) {
  const { openedLink, navigateTo } = useNavigation();
  const [store] = useState(() => createSessionStore(playChime));
  const { session, runningSince, stepsOpened, log } = useSyncExternalStore(
    store.subscribe,
    store.getState
  );

  useEffect(() => store.connect(), [store]);

  const atStep = session !== undefined && openedLink === stepLink(session);

  const openStep = (opened: PracticeSession | undefined) => {
    if (!opened) return;
    const { page, search } = opened.steps[opened.index];
    navigateTo(page, search);
    // The step before may have been scrolled down
    window.scrollTo(0, 0);
  };

  // Every press that keeps the clock running unlocks the chime that sounds later
  const value: PracticeSessionContextType = {
    store,
    session,
    isRunning: runningSince !== undefined,
    stepsOpened,
    atStep,
    log,
    start: (steps, weekday) => {
      unlockChime();
      openStep(store.start(steps, weekday));
    },
    pause: store.pause,
    resume: () => {
      unlockChime();
      const untouched = store.isUntouched();
      store.resume();
      if (untouched && !atStep) openStep(store.reopen());
    },
    next: () => {
      unlockChime();
      if (!store.justOpened()) openStep(store.next());
    },
    back: () => {
      unlockChime();
      openStep(store.back());
    },
    goToStep: () => openStep(store.reopen()),
    finish: () => {
      if (store.justOpened()) return;
      store.finish();
      navigateTo('practice');
      window.scrollTo(0, 0);
      focusMain();
    },
    end: () => {
      store.end();
      focusMain();
    },
  };

  return (
    <PracticeSessionContext.Provider value={value}>{children}</PracticeSessionContext.Provider>
  );
}
