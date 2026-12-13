/**
 * Rules of the note-finding games, kept pure so they can be tested without the page.
 *
 * Checklist and Whole neck let the player mark frets freely and grade the marks
 * only when the player says done. Flash judges each tap at once.
 */

import { FRETBOARD_CONSTANTS } from '@/shared/constants/fretboard';
import { getNoteAtFret, STANDARD_TUNING } from '@/shared/utils/musicTheory';
import { fretKey } from '@/shared/utils/fretPositions';
import { positionsWhere } from '@/shared/utils/neckDots';
import { accidentals } from '@/shared/utils/accidentals';
import { KEY_NAMES } from '@/shared/utils/keys';

/** A note to find on one string: string index 0 is the high E */
export interface Target {
  stringIndex: number;
  pc: number;
}

/** The game types, in the order the switch shows them; the ids appear in links */
export const GAME_TYPES = ['list', 'neck', 'flash'] as const;
export type GameType = (typeof GAME_TYPES)[number];

/** Name of a string as players say it, with the two E strings told apart */
export function stringName(stringIndex: number): string {
  if (stringIndex === 0) return 'high E';
  if (stringIndex === STANDARD_TUNING.length - 1) return 'low E';
  return ['E', 'B', 'G', 'D', 'A', 'E'][stringIndex];
}

/** The note as the page shows it, one spelling per pitch class */
export function noteName(pc: number): string {
  return accidentals(KEY_NAMES.major[pc]);
}

/** The note at a fret key such as `4-3` */
export function noteAt(key: string): number {
  const [stringIndex, fret] = key.split('-').map(Number);
  return getNoteAtFret(stringIndex, fret);
}

/** Every fret key on the target's string where its note sits, open string included */
function placesOf({ stringIndex, pc }: Target): string[] {
  const places: string[] = [];
  for (let fret = 0; fret <= FRETBOARD_CONSTANTS.MAX_FRET; fret++) {
    if (getNoteAtFret(stringIndex, fret) === pc) places.push(fretKey(stringIndex, fret));
  }
  return places;
}

// ---------------------------------------------------------------------------
// Marked and graded games: Checklist and Whole neck

/** One thing to find: any of `accept` finds it, and `reveal` shows it when missed */
export interface Goal {
  accept: readonly string[];
  reveal: string;
}

/** A checklist entry: the note on its string, and the fret the list gave it */
export interface ChecklistTarget extends Target {
  fret: number;
}

/** Frets the checklist covers: one note each, so twelve notes */
export const CHECKLIST_FRETS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/**
 * A checklist: one note for each fret from 1 to 12, each on a random string,
 * listed in random order so the list does not give the frets away.
 */
export function checklistTargets(random: () => number): ChecklistTarget[] {
  const targets = CHECKLIST_FRETS.map((fret) => {
    const stringIndex = Math.floor(random() * STANDARD_TUNING.length);
    return { stringIndex, pc: getNoteAtFret(stringIndex, fret), fret };
  });
  for (let i = targets.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [targets[i], targets[j]] = [targets[j], targets[i]];
  }
  return targets;
}

/** A checklist entry is found at any fret of its note on its string (3 or 15 for C on A) */
export function checklistGoals(targets: readonly ChecklistTarget[]): Goal[] {
  return targets.map((target) => ({
    accept: placesOf(target),
    reveal: fretKey(target.stringIndex, target.fret),
  }));
}

/** Whole neck: every place the note sits, frets 0 to 21, each one to mark */
export function wholeNeckGoals(pc: number): Goal[] {
  return [...positionsWhere((stringIndex, fret) => getNoteAtFret(stringIndex, fret) === pc)].map(
    (key) => ({ accept: [key], reveal: key })
  );
}

/** Tap a fret to mark it, and tap it again to take the mark away */
export function toggleMark(marks: ReadonlySet<string>, key: string): Set<string> {
  const next = new Set(marks);
  if (!next.delete(key)) next.add(key);
  return next;
}

export interface Grade {
  /** Marks that find a goal */
  right: Set<string>;
  /** Marks that find nothing */
  wrong: Set<string>;
  /** Where each goal no mark found sits */
  missed: Set<string>;
  /** Whether each goal was found, in the goals' order */
  found: boolean[];
}

export function grade(goals: readonly Goal[], marks: ReadonlySet<string>): Grade {
  const accepted = new Set(goals.flatMap((goal) => goal.accept));
  const right = new Set([...marks].filter((key) => accepted.has(key)));
  const wrong = new Set([...marks].filter((key) => !accepted.has(key)));
  const found = goals.map((goal) => goal.accept.some((key) => marks.has(key)));
  const missed = new Set(goals.filter((_, index) => !found[index]).map((goal) => goal.reveal));
  return { right, wrong, missed, found };
}

// ---------------------------------------------------------------------------
// Flash: one prompt at a time, judged at once

/** The round lengths to choose from, in seconds; the ids appear in links (`time`) */
export const FLASH_TIMES = [30, 60, 120, 300] as const;
export type FlashTime = (typeof FLASH_TIMES)[number];
export const DEFAULT_FLASH_TIME: FlashTime = 60;

export interface FlashState {
  targets: Target[];
  /** The fret key where each target was found, or null while it is open */
  found: (string | null)[];
  /** The last wrong tap, drawn in red until the next tap */
  miss: string | null;
  mistakes: number;
}

function sameTarget(a: Target, b: Target): boolean {
  return a.stringIndex === b.stringIndex && a.pc === b.pc;
}

/** A random target, never `avoid` */
export function randomTarget(random: () => number, avoid?: Target): Target {
  for (;;) {
    const target = {
      stringIndex: Math.floor(random() * STANDARD_TUNING.length),
      pc: Math.floor(random() * 12),
    };
    if (!avoid || !sameTarget(avoid, target)) return target;
  }
}

export function newFlash(first: Target): FlashState {
  return { targets: [first], found: [null], miss: null, mistakes: 0 };
}

/** The prompt being asked: the first one not found yet */
export function currentTarget(state: FlashState): Target {
  return state.targets[state.found.indexOf(null)];
}

/**
 * Judge a tap against the current prompt. Its note on its string finds it, at
 * any fret; a tap on a found position changes nothing; any other tap is a mistake.
 */
export function flashTap(state: FlashState, stringIndex: number, fret: number): FlashState {
  const key = fretKey(stringIndex, fret);
  if (state.found.includes(key)) return { ...state, miss: null };
  const index = state.found.indexOf(null);
  if (index === -1 || !sameTarget(state.targets[index], { stringIndex, pc: noteAt(key) })) {
    return { ...state, miss: key, mistakes: state.mistakes + 1 };
  }
  const found = [...state.found];
  found[index] = key;
  return { ...state, found, miss: null };
}

/** Ask the next prompt, after the current one is found */
export function extendFlash(state: FlashState, target: Target): FlashState {
  return { ...state, targets: [...state.targets, target], found: [...state.found, null] };
}

export function flashScore(state: FlashState): number {
  return state.found.filter((where) => where !== null).length;
}
