import { createContext, useContext, useSyncExternalStore } from 'react';
import type { SessionStore } from './sessionStore';
import type { LogEntry, PracticeSession, SessionStep, Weekday } from './types';

interface PracticeSessionValue {
  /** The open session. Its `spent` is up to 5 seconds behind while running */
  session: PracticeSession | undefined;
  isRunning: boolean;
  /** Changes when the learner opens a step here; 0 for a session loaded from storage */
  stepsOpened: number;
  /** The open page was opened by the current step, with the step's settings */
  atStep: boolean;
  /** Minutes and finished days, updated when a session closes */
  log: LogEntry[];
  /** Starts a session and opens its first step. An open session is ended first */
  start: (steps: SessionStep[], weekday: Weekday) => void;
  pause: () => void;
  /** Also opens the step's page when this tab has not opened it since the session was loaded */
  resume: () => void;
  /** Opens the next step's page; a paused step stays paused, after a finished one the clock runs.
   * Ignored for half a second after a step opens, as is `finish`, so a double press counts once */
  next: () => void;
  back: () => void;
  /** Opens the current step's page and settings again */
  goToStep: () => void;
  /** Marks the session's date done and opens My practice */
  finish: () => void;
  /** Keeps the minutes without marking the date done, and stays on the page */
  end: () => void;
}

export interface PracticeSessionContextType extends PracticeSessionValue {
  store: SessionStore;
}

export const PracticeSessionContext = createContext<PracticeSessionContextType | undefined>(
  undefined
);

function useSessionContext(): PracticeSessionContextType {
  const context = useContext(PracticeSessionContext);
  if (context === undefined) {
    throw new Error('usePracticeSession must be used within a PracticeSessionProvider');
  }
  return context;
}

/** The practice session and its actions. The countdown is in `useRemainingMs` */
export function usePracticeSession(): PracticeSessionValue {
  return useSessionContext();
}

/** Milliseconds left in the current step. A component that reads it draws again every second */
export function useRemainingMs(): number {
  const { store } = useSessionContext();
  return useSyncExternalStore(store.subscribe, store.getRemainingMs);
}
