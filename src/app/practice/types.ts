/** Shared vocabulary of the practice plan: setup answers, plan, exercises, session and log */

import type { AppPage } from '../navigation/pages';

/** Ids are part of shared plan links, so renaming one breaks links already sent */
export const LEARNER_TYPES = ['open', 'barre', 'shredder'] as const;
export type LearnerType = (typeof LEARNER_TYPES)[number];

export const GOALS = ['songs', 'solos', 'neck'] as const;
export type Goal = (typeof GOALS)[number];

export const TOPICS = [
  'caged',
  'scales',
  '3nps',
  'chords',
  'progressions',
  'triads',
  'sevenths',
  'arpeggios',
] as const;
export type Topic = (typeof TOPICS)[number];

/** Monday first; a weekday is its index in this list */
export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const SESSION_LENGTHS = [15, 30, 45, 60] as const;
export type SessionLength = (typeof SESSION_LENGTHS)[number];

export type StepKind = 'warmup' | 'rhythm' | Topic | 'find';

export interface PlanStep {
  kind: StepKind;
  /** Whole minutes */
  minutes: number;
}

/** One practice day: warm-up, rhythm, one to three different topics, find game, in that order */
export interface DayPlan {
  weekday: Weekday;
  steps: PlanStep[];
}

export interface SetupAnswers {
  type: LearnerType;
  goal: Goal;
  /** In `TOPICS` order, at least one */
  topics: Topic[];
  /** Monday first, at least one */
  weekdays: Weekday[];
  minutes: SessionLength;
}

export interface Plan {
  type: LearnerType;
  goal: Goal;
  topics: Topic[];
  minutes: SessionLength;
  /** Monday first, at least one */
  days: DayPlan[];
}

/** One way to play an exercise, e.g. in G */
export interface ExerciseVariant {
  /** Fills `{variant}` in the title and instruction; shown with ♭ and ♯ glyphs */
  label: string;
  /** Link params added to the exercise's own */
  params: Readonly<Record<string, string>>;
}

export interface Exercise {
  kind: StepKind;
  type: LearnerType;
  /** Short, e.g. `CAGED in {variant}` */
  title: string;
  /** One sentence that says what to play */
  instruction: string;
  page: AppPage;
  /** Settings in the target page's own link format */
  params: Readonly<Record<string, string>>;
  /** At least one */
  variants: readonly ExerciseVariant[];
}

/** A plan step with its exercise chosen, ready to open */
export interface SessionStep {
  kind: StepKind;
  minutes: number;
  title: string;
  instruction: string;
  page: AppPage;
  /** Query with its `?`, or empty */
  search: string;
}

export interface PracticeSession {
  /** Local date the session started, `YYYY-MM-DD` */
  date: string;
  /** Whose routine is played; not always today's weekday */
  weekday: Weekday;
  steps: SessionStep[];
  /** Current step */
  index: number;
  /** Milliseconds practiced in each step, never more than its planned length */
  spent: number[];
}

/** What was practiced on one local date */
export interface LogEntry {
  date: string;
  /** Milliseconds */
  spent: number;
  /** Finish was pressed on a session's last step */
  done: boolean;
}
