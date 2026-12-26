import { describe, expect, it } from 'vitest';
import { getNoteAtFret } from '@/shared/utils/musicTheory';
import {
  CHECKLIST_TOP_FRET,
  checklistGoals,
  checklistTargets,
  extendFlash,
  flashScore,
  flashTap,
  grade,
  newFlash,
  stringName,
  toggleMark,
  wholeNeckGoals,
} from './findNotes';

// String 4 is the A string: C at frets 3 and 15, D at 5
const C_ON_A = { stringIndex: 4, pc: 0, fret: 3 };
const D_ON_A = { stringIndex: 4, pc: 2, fret: 5 };

/** A repeatable random source: a small linear congruential generator */
function seeded(seed = 1) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

describe('checklist', () => {
  it('gives each string one note, high E first as on the neck, no note twice', () => {
    for (let seed = 1; seed < 50; seed++) {
      const targets = checklistTargets(seeded(seed));
      expect(targets.map((t) => t.stringIndex)).toEqual([0, 1, 2, 3, 4, 5]);
      expect(new Set(targets.map((t) => t.pc)).size).toBe(6);
      for (const { stringIndex, fret, pc } of targets) {
        expect(fret).toBeGreaterThanOrEqual(1);
        expect(fret).toBeLessThanOrEqual(CHECKLIST_TOP_FRET);
        expect(getNoteAtFret(stringIndex, fret)).toBe(pc);
      }
    }
  });

  it('accepts a note at either of its frets on its string', () => {
    const goals = checklistGoals([C_ON_A]);
    expect(grade(goals, new Set(['4-3'])).found).toEqual([true]);
    expect(grade(goals, new Set(['4-15'])).found).toEqual([true]);
  });

  it('grades the right note on the wrong string as wrong, and reveals the miss', () => {
    // Fret 8 on the low E is a C too
    const result = grade(checklistGoals([C_ON_A, D_ON_A]), new Set(['5-8', '4-5']));
    expect([...result.right]).toEqual(['4-5']);
    expect([...result.wrong]).toEqual(['5-8']);
    expect([...result.missed]).toEqual(['4-3']);
    expect(result.found).toEqual([false, true]);
  });
});

describe('whole neck', () => {
  it('asks for every C on the neck, frets 0 to 21', () => {
    const keys = wholeNeckGoals(0).map((goal) => goal.reveal);
    // A string: frets 3 and 15; low E: 8 and 20; high E: 8 and 20
    expect(keys).toEqual(expect.arrayContaining(['4-3', '4-15', '5-8', '5-20', '0-8', '0-20']));
    expect(keys).toHaveLength(11);
  });

  it('needs each place marked on its own', () => {
    const result = grade(wholeNeckGoals(0), new Set(['4-3']));
    expect(result.found.filter(Boolean)).toHaveLength(1);
    expect(result.missed.has('4-15')).toBe(true);
  });
});

describe('toggleMark', () => {
  it('marks a fret and takes the mark away on a second tap', () => {
    const once = toggleMark(new Set(), '4-3');
    expect([...once]).toEqual(['4-3']);
    expect([...toggleMark(once, '4-3')]).toEqual([]);
  });
});

describe('flash', () => {
  it('finds only the current prompt', () => {
    const state = extendFlash(newFlash(C_ON_A), D_ON_A);
    expect(flashTap(state, 4, 5).mistakes).toBe(1);
    expect(flashScore(flashTap(state, 4, 15))).toBe(1);
  });

  it('ignores a second tap on a found position', () => {
    const once = extendFlash(flashTap(newFlash(C_ON_A), 4, 3), D_ON_A);
    const twice = flashTap(once, 4, 3);
    expect(twice.mistakes).toBe(0);
    expect(flashScore(twice)).toBe(1);
  });

  it('finds a repeated prompt at the fret that found it before', () => {
    const cThenD = extendFlash(flashTap(newFlash(C_ON_A), 4, 3), D_ON_A);
    const cAgain = extendFlash(flashTap(cThenD, 4, 5), C_ON_A);
    const state = flashTap(cAgain, 4, 3);
    expect(flashScore(state)).toBe(3);
    expect(state.mistakes).toBe(0);
  });

  it('counts a wrong tap', () => {
    const state = flashTap(newFlash(C_ON_A), 5, 8);
    expect(state.miss).toBe('5-8');
    expect(state.mistakes).toBe(1);
  });
});

describe('stringName', () => {
  it('tells the two E strings apart', () => {
    expect(stringName(0)).toBe('high E');
    expect(stringName(4)).toBe('A');
    expect(stringName(5)).toBe('low E');
  });
});
