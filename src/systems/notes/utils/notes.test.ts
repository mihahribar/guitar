import { describe, expect, it } from 'vitest';
import { STANDARD_TUNING } from '@/shared/utils/musicTheory';
import { ALL_TONES, LETTERS, NATURAL_PITCH, ROOTS, TONES, type Letter } from '../constants';
import {
  decodeNotes,
  encodeNotes,
  INITIAL_NOTES_STATE,
  notesReducer,
  type NotesState,
} from '../hooks/useNotesState';
import { rootForPitch, rootName, spellNote, toneAt } from './notes';

const ACCIDENTAL_SHIFT: Record<string, number> = { '♭♭': -2, '♭': -1, '': 0, '#': 1, '##': 2 };

/** Pitch class and letter of a spelled note such as `B♭♭` */
function readNote(note: string): { letter: Letter; pc: number } {
  const letter = note[0] as Letter;
  return { letter, pc: (NATURAL_PITCH[letter] + ACCIDENTAL_SHIFT[note.slice(1)] + 12) % 12 };
}

describe('spellNote', () => {
  it('moves the letter by the interval number and lands on the right pitch in every key', () => {
    for (const root of ROOTS) {
      for (const tone of TONES) {
        const { letter, pc } = readNote(spellNote(root, tone.semitones));
        expect(LETTERS.indexOf(letter)).toBe((LETTERS.indexOf(root.letter) + tone.steps) % 7);
        expect(pc).toBe((root.pc + tone.semitones) % 12);
      }
    }
  });

  it('spells notes the way a guitarist reads them', () => {
    const spell = (rootPc: number, semitones: number) => spellNote(rootForPitch(rootPc), semitones);
    expect(spell(5, 10)).toBe('E♭'); // F's ♭7
    expect(spell(4, 4)).toBe('G#'); // E's 3
    expect(spell(1, 8)).toBe('B♭♭'); // D♭'s ♭6
    expect(spell(8, 3)).toBe('C♭'); // A♭'s ♭3
    expect(spell(6, 11)).toBe('E#'); // F#'s 7
    expect(spell(0, 6)).toBe('G♭'); // C's ♭5
    expect(spell(0, 0)).toBe('C');
  });
});

describe('roots', () => {
  it('offers one spelling per pitch class, named as in most key signatures', () => {
    expect(ROOTS.map(rootName)).toEqual([
      'C',
      'D♭',
      'D',
      'E♭',
      'E',
      'F',
      'F#',
      'G',
      'A♭',
      'A',
      'B♭',
      'B',
    ]);
    ROOTS.forEach((root, pc) => expect(root.pc).toBe(pc));
  });
});

describe('toneAt', () => {
  it('reads each open string as its interval from the root', () => {
    STANDARD_TUNING.forEach((openPc, stringIndex) => {
      expect(toneAt(0, stringIndex, 0)).toBe(openPc);
    });
  });

  it('matches frets on a real guitar', () => {
    expect(toneAt(0, 5, 8)).toBe(0); // low E, 8th fret: C
    expect(toneAt(0, 4, 3)).toBe(0); // A string, 3rd fret: C
    expect(toneAt(0, 4, 7)).toBe(4); // A string, 7th fret: E, the 3 of C
    expect(toneAt(7, 0, 3)).toBe(0); // high E, 3rd fret: G
    expect(toneAt(9, 2, 2)).toBe(0); // G string, 2nd fret: A
    expect(toneAt(0, 1, 1)).toBe(0); // B string, 1st fret: C
    expect(toneAt(0, 3, 10)).toBe(0); // D string, 10th fret: C
  });
});

describe('notesReducer', () => {
  it('toggles tones but never leaves none lit', () => {
    let state = notesReducer(INITIAL_NOTES_STATE, { type: 'TOGGLE_TONE', payload: 0 });
    expect(state.tones).toEqual([0]);
    state = notesReducer(state, { type: 'TOGGLE_TONE', payload: 7 });
    state = notesReducer(state, { type: 'TOGGLE_TONE', payload: 4 });
    expect(state.tones).toEqual([0, 4, 7]);
  });

  it('starts on the root alone', () => {
    expect(INITIAL_NOTES_STATE.tones).toEqual([0]);
  });

  it('lights every tone, then collapses back to the root', () => {
    let state = notesReducer(INITIAL_NOTES_STATE, { type: 'TOGGLE_ALL_TONES' });
    expect(state.tones).toEqual(ALL_TONES);
    state = notesReducer(state, { type: 'TOGGLE_ALL_TONES' });
    expect(state.tones).toEqual([0]);
  });

  it('moves the root a semitone, wrapping at the octave', () => {
    const atB = { ...INITIAL_NOTES_STATE, rootPc: 11 };
    expect(notesReducer(atB, { type: 'SHIFT_ROOT', payload: 1 }).rootPc).toBe(0);
    expect(notesReducer(INITIAL_NOTES_STATE, { type: 'SHIFT_ROOT', payload: -1 }).rootPc).toBe(11);
  });

  it('switches the labels', () => {
    expect(notesReducer(INITIAL_NOTES_STATE, { type: 'TOGGLE_LABELS' }).intervalLabels).toBe(true);
  });
});

describe('notes links', () => {
  const decode = (search: string) => decodeNotes(new URLSearchParams(search));

  it('leaves the defaults out of the link', () => {
    expect(encodeNotes(INITIAL_NOTES_STATE).toString()).toBe('');
  });

  it('writes the picker spelling and chip names', () => {
    const state: NotesState = { rootPc: 10, tones: [0, 3, 7], intervalLabels: true };
    expect(encodeNotes(state).toString()).toBe('key=Bb&tones=R%2Cb3%2C5&int=1');
  });

  it('round-trips every root and a range of tone sets', () => {
    const toneSets = [[0], [0, 4, 7], [0, 3, 7, 10], [1, 6, 8], [...ALL_TONES]];
    for (let rootPc = 0; rootPc < 12; rootPc++) {
      for (const tones of toneSets) {
        for (const intervalLabels of [false, true]) {
          const state = { rootPc, tones, intervalLabels };
          expect(decodeNotes(encodeNotes(state))).toEqual(state);
        }
      }
    }
  });

  it('lands a sharp key on the picker spelling of its pitch', () => {
    expect(decode('key=C%23').rootPc).toBe(1);
    expect(rootName(rootForPitch(decode('key=C%23').rootPc))).toBe('D♭');
  });

  it('writes every tone when all are lit', () => {
    const all = { ...INITIAL_NOTES_STATE, tones: [...ALL_TONES] };
    expect(encodeNotes(all).get('tones')).toBe('R,b2,2,b3,3,4,b5,5,b6,6,b7,7');
  });

  it('reads ♭ and b alike, in any order', () => {
    expect(decode('tones=R,♭3,5')).toEqual(decode('tones=5,b3,R'));
    expect(decode('tones=R,♭3,5').tones).toEqual([0, 3, 7]);
  });

  it('falls back to the defaults for junk', () => {
    expect(decode('key=Q&tones=x,9&int=yes')).toEqual(INITIAL_NOTES_STATE);
  });
});
