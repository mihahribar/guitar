import { describe, expect, it } from 'vitest';
import { ROOTS } from '../constants';
import {
  decodeNotes,
  encodeNotes,
  INITIAL_NOTES_STATE,
  notesReducer,
  type NotesState,
} from '../hooks/useNotesState';
import { rootForPitch, rootName } from './notes';

describe('note spellings', () => {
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

  it('wraps any pitch into the octave', () => {
    expect(rootName(rootForPitch(13))).toBe('D♭');
    expect(rootName(rootForPitch(-1))).toBe('B');
  });
});

describe('notesReducer', () => {
  it('starts on C without note names', () => {
    expect(INITIAL_NOTES_STATE).toEqual({ rootPc: 0, showAllNotes: false });
  });

  it('moves the note a semitone, wrapping at the octave', () => {
    const atB = { ...INITIAL_NOTES_STATE, rootPc: 11 };
    expect(notesReducer(atB, { type: 'SHIFT_ROOT', payload: 1 }).rootPc).toBe(0);
    expect(notesReducer(INITIAL_NOTES_STATE, { type: 'SHIFT_ROOT', payload: -1 }).rootPc).toBe(11);
  });

  it('sets the note picked from the menu or a fret', () => {
    expect(notesReducer(INITIAL_NOTES_STATE, { type: 'SET_ROOT', payload: 6 }).rootPc).toBe(6);
  });

  it('switches the note names', () => {
    expect(notesReducer(INITIAL_NOTES_STATE, { type: 'TOGGLE_ALL_NOTES' }).showAllNotes).toBe(true);
  });
});

describe('notes links', () => {
  const decode = (search: string) => decodeNotes(new URLSearchParams(search));

  it('leaves the defaults out of the link', () => {
    expect(encodeNotes(INITIAL_NOTES_STATE).toString()).toBe('');
  });

  it('writes the picker spelling', () => {
    const state: NotesState = { rootPc: 10, showAllNotes: true };
    expect(encodeNotes(state).toString()).toBe('key=Bb&notes=1');
  });

  it('round-trips every note', () => {
    for (let rootPc = 0; rootPc < 12; rootPc++) {
      for (const showAllNotes of [false, true]) {
        const state = { rootPc, showAllNotes };
        expect(decodeNotes(encodeNotes(state))).toEqual(state);
      }
    }
  });

  it('lands a sharp key on the picker spelling of its pitch', () => {
    expect(rootName(rootForPitch(decode('key=C%23').rootPc))).toBe('D♭');
  });

  it('falls back to the defaults for junk', () => {
    expect(decode('key=Q&notes=yes')).toEqual(INITIAL_NOTES_STATE);
  });
});
