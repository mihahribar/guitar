import { describe, it, expect } from 'vitest';
import { FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import { ARPEGGIO_TYPES, ARPEGGIO_TYPE_ORDER, arpeggioChordName } from '../constants/types';
import { FRETBOARD_CONSTANTS } from '@/shared/constants/fretboard';
import { buildCagedPositions } from '@/shared/utils/cagedPositions';
import { absoluteOpenPitches, getNoteAtFret } from '@/shared/utils/musicTheory';
import type { ArpeggioPosition, ArpeggiosState } from '../types';
import {
  arpeggiosReducer,
  createInitialArpeggiosState,
  decodeArpeggios,
  encodeArpeggios,
} from '../hooks/useArpeggiosState';
import {
  buildArpeggio,
  buildPositionMap,
  buildSequence,
  createShapeStyle,
  rotateShape,
  shapeWindow,
  sortShapes,
  visiblePositions,
} from './arpeggios';

const OPEN_PITCHES = absoluteOpenPitches();
const ROOTS = Array.from({ length: 12 }, (_, root) => root);

/** Frets per string, low E (index 5) first, each string sorted */
function fretsByString(position: ArpeggioPosition): number[][] {
  return [5, 4, 3, 2, 1, 0].map((s) =>
    position.notes
      .filter((note) => note.stringIndex === s)
      .map((note) => note.fretNumber)
      .sort((a, b) => a - b)
  );
}

describe('buildArpeggio', () => {
  it('builds C major from the E shape at fret 8', () => {
    // Low E to high E: C | E G | C | E | G | C
    expect(fretsByString(buildArpeggio(0, 'major', 'E', 8))).toEqual([
      [8],
      [7, 10],
      [10],
      [9],
      [8],
      [8],
    ]);
  });

  it('builds C maj7 from the E shape at fret 8', () => {
    // Low E to high E: B C | E G | B C | E | G | B C
    expect(fretsByString(buildArpeggio(0, 'maj7', 'E', 8))).toEqual([
      [7, 8],
      [7, 10],
      [9, 10],
      [9],
      [8],
      [7, 8],
    ]);
  });

  it('labels the C maj7 E shape by chord tone', () => {
    const labels = buildArpeggio(0, 'maj7', 'E', 8).notes.map(
      (n) => `${n.stringIndex}-${n.fretNumber}:${n.toneLabel}`
    );
    expect(labels).toContain('5-8:R');
    expect(labels).toContain('5-7:7');
    expect(labels).toContain('4-7:3');
    expect(labels).toContain('4-10:5');
  });

  for (const root of ROOTS) {
    for (const quality of ARPEGGIO_TYPE_ORDER) {
      it(`holds a clean arpeggio in every shape of root ${root} ${quality}`, () => {
        const chord = ARPEGGIO_TYPES[quality];
        for (const { shape, basePosition } of buildCagedPositions(root)) {
          const { minFret, maxFret } = shapeWindow(shape, basePosition);
          const { notes } = buildArpeggio(root, quality, shape, basePosition);
          const pitches = notes.map((n) => OPEN_PITCHES[n.stringIndex] + n.fretNumber);

          for (const note of notes) {
            const interval = (getNoteAtFret(note.stringIndex, note.fretNumber) - root + 12) % 12;
            expect(chord.intervals).toContain(interval);
            expect(note.toneLabel).toBe(chord.toneLabels[chord.intervals.indexOf(interval)]);
            expect(note.fretNumber).toBeGreaterThanOrEqual(minFret);
            expect(note.fretNumber).toBeLessThanOrEqual(maxFret);
            expect(note.fretNumber).toBeGreaterThanOrEqual(0);
            expect(note.fretNumber).toBeLessThanOrEqual(FRETBOARD_CONSTANTS.MAX_FRET);
          }
          expect(new Set(pitches).size).toBe(pitches.length);
          expect(new Set(notes.map((n) => n.toneLabel))).toEqual(new Set(chord.toneLabels));
        }
      });
    }
  }

  it('keeps one box per letter across every type', () => {
    for (const root of ROOTS) {
      for (const { shape, basePosition } of buildCagedPositions(root)) {
        const window = shapeWindow(shape, basePosition);
        for (const quality of ARPEGGIO_TYPE_ORDER) {
          for (const note of buildArpeggio(root, quality, shape, basePosition).notes) {
            expect(note.fretNumber).toBeGreaterThanOrEqual(window.minFret);
            expect(note.fretNumber).toBeLessThanOrEqual(window.maxFret);
          }
        }
      }
    }
  });
});

describe('buildSequence', () => {
  it('walks the shapes up the neck in C A G E D order', () => {
    const shapes = buildSequence(0, 'maj7').map((p) => p.shape);
    expect(shapes.slice(0, 6)).toEqual(['C', 'A', 'G', 'E', 'D', 'C']);
  });
});

describe('shape helpers', () => {
  it('rotates along C A G E D and wraps', () => {
    expect(rotateShape('E', 1)).toBe('D');
    expect(rotateShape('D', 1)).toBe('C');
    expect(rotateShape('C', -1)).toBe('D');
  });

  it('sorts shapes in C A G E D order without duplicates', () => {
    expect(sortShapes(['D', 'C', 'E', 'C'])).toEqual(['C', 'E', 'D']);
    expect(sortShapes([...FULL_CAGED_SEQUENCE].reverse())).toEqual([...FULL_CAGED_SEQUENCE]);
  });
});

describe('visiblePositions', () => {
  const sequence = buildSequence(0, 'maj7');

  it('shows the position of each shape nearest the anchor', () => {
    const visible = visiblePositions(sequence, ['E', 'D'], 8, false);
    expect(visible.map((p) => [p.shape, p.basePosition])).toEqual([
      ['E', 8],
      ['D', 10],
    ]);
  });

  it('shows every occurrence on the whole neck', () => {
    const visible = visiblePositions(sequence, ['C'], 8, true);
    expect(visible.map((p) => p.basePosition)).toEqual([0, 12]);
  });

  it('splits the colour of a note shared by two shapes', () => {
    const map = buildPositionMap(visiblePositions(sequence, ['E', 'D'], 8, false));
    const shared = [...map.values()].find((dot) => dot.shapes.length === 2);
    expect(shared?.shapes).toEqual(['E', 'D']);
    expect(createShapeStyle(shared!.shapes)).toHaveProperty('background');
  });
});

describe('arpeggiosReducer', () => {
  // C walk: C0 A3 G5 E8 D10 C12 A15 G17
  const initial = createInitialArpeggiosState();
  const at = (state: ArpeggiosState) => [state.shapes, state.anchorFret];

  it('starts on the E shape of C major', () => {
    expect(at(initial)).toEqual([['E'], 8]);
    expect(initial.root).toBe(0);
    expect(initial.quality).toBe('major');
  });

  it('walks one position up or down the neck', () => {
    const up = arpeggiosReducer(initial, { type: 'NEXT' });
    expect(at(up)).toEqual([['D'], 10]);
    expect(at(arpeggiosReducer(up, { type: 'NEXT' }))).toEqual([['C'], 12]);
    expect(at(arpeggiosReducer(initial, { type: 'PREVIOUS' }))).toEqual([['G'], 5]);
  });

  it('wraps from the top of the neck back to the bottom', () => {
    const top: ArpeggiosState = { ...initial, shapes: ['G'], anchorFret: 17 };
    expect(at(arpeggiosReducer(top, { type: 'NEXT' }))).toEqual([['C'], 0]);
  });

  it('walks a group and keeps its spacing', () => {
    const group: ArpeggiosState = { ...initial, shapes: ['E', 'D'] };
    const up = arpeggiosReducer(group, { type: 'NEXT' });
    expect(at(up)).toEqual([['C', 'D'], 10]);
    expect(at(arpeggiosReducer(up, { type: 'PREVIOUS' }))).toEqual([['E', 'D'], 8]);
  });

  it('never empties the selection', () => {
    expect(arpeggiosReducer(initial, { type: 'TOGGLE_SHAPE', payload: 'E' })).toBe(initial);
    const two = arpeggiosReducer(initial, { type: 'TOGGLE_SHAPE', payload: 'C' });
    expect(two.shapes).toEqual(['C', 'E']);
  });

  it('solos a shape at its position nearest the anchor', () => {
    const solo = arpeggiosReducer(initial, { type: 'SOLO_SHAPE', payload: 'A' });
    expect(at(solo)).toEqual([['A'], 3]);
  });

  it('selects every shape, then collapses back to the lead', () => {
    const all = arpeggiosReducer(initial, { type: 'TOGGLE_ALL_SHAPES' });
    expect(all.shapes).toEqual([...FULL_CAGED_SEQUENCE]);
    expect(arpeggiosReducer(all, { type: 'TOGGLE_ALL_SHAPES' }).shapes).toEqual(['E']);
  });

  it('changes the type without moving the box', () => {
    const minor = arpeggiosReducer(initial, { type: 'SET_QUALITY', payload: 'min7' });
    expect(minor.quality).toBe('min7');
    expect(at(minor)).toEqual(at(initial));
    expect(arpeggiosReducer(initial, { type: 'QUALITY_NEXT' }).quality).toBe('minor');
  });

  it('steps only through the current family, and stops at either end', () => {
    expect(arpeggiosReducer(initial, { type: 'QUALITY_PREVIOUS' })).toBe(initial);
    const augmented = arpeggiosReducer(initial, { type: 'SET_QUALITY', payload: 'augmented' });
    expect(arpeggiosReducer(augmented, { type: 'QUALITY_NEXT' })).toBe(augmented);
    const maj7 = arpeggiosReducer(initial, { type: 'SET_QUALITY', payload: 'maj7' });
    expect(arpeggiosReducer(maj7, { type: 'QUALITY_PREVIOUS' })).toBe(maj7);
    expect(arpeggiosReducer(maj7, { type: 'QUALITY_NEXT' }).quality).toBe('dom7');
    const dim7 = arpeggiosReducer(initial, { type: 'SET_QUALITY', payload: 'dim7' });
    expect(arpeggiosReducer(dim7, { type: 'QUALITY_NEXT' })).toBe(dim7);
  });

  it('switches family to the matching chord, keeping the box', () => {
    const family = (quality: ArpeggiosState['quality'], payload: 'triads' | 'sevenths') =>
      arpeggiosReducer({ ...initial, quality }, { type: 'SET_FAMILY', payload }).quality;
    expect(family('major', 'sevenths')).toBe('maj7');
    expect(family('minor', 'sevenths')).toBe('min7');
    expect(family('diminished', 'sevenths')).toBe('min7b5');
    expect(family('augmented', 'sevenths')).toBe('maj7');
    expect(family('dom7', 'triads')).toBe('major');
    expect(family('min7', 'triads')).toBe('minor');
    expect(family('dim7', 'triads')).toBe('diminished');
    expect(family('min7', 'sevenths')).toBe('min7');
    const sevenths = arpeggiosReducer(initial, { type: 'SET_FAMILY', payload: 'sevenths' });
    expect(at(sevenths)).toEqual(at(initial));
  });

  it('keeps the shapes on a new root, at their lowest position', () => {
    // G: the E shape sits at fret 3
    expect(at(arpeggiosReducer(initial, { type: 'SET_ROOT', payload: 7 }))).toEqual([['E'], 3]);
  });
});

describe('arpeggios URL', () => {
  it('leaves the defaults out of the link', () => {
    expect(encodeArpeggios(createInitialArpeggiosState()).toString()).toBe('');
  });

  it('writes a seventh type into the link, since the default is major', () => {
    const maj7 = arpeggiosReducer(createInitialArpeggiosState(), {
      type: 'SET_QUALITY',
      payload: 'maj7',
    });
    expect(encodeArpeggios(maj7).toString()).toBe('type=maj7');
  });

  it('reads a triad type from a link and writes it back', () => {
    const state = decodeArpeggios(new URLSearchParams('type=minor'));
    expect(state.quality).toBe('minor');
    expect(encodeArpeggios(state).toString()).toBe('type=minor');
  });

  it('reads type and shapes from a link', () => {
    const state = decodeArpeggios(new URLSearchParams('type=min7b5&shapes=d,e'));
    expect(state.quality).toBe('min7b5');
    expect(state.shapes).toEqual(['E', 'D']);
    expect(encodeArpeggios(state).get('shapes')).toBe('e,d');
  });

  it("starts a key-only link at that key's defaults", () => {
    expect(decodeArpeggios(new URLSearchParams('key=G'))).toEqual(createInitialArpeggiosState(7));
  });

  it('round-trips every root, type and walk step', () => {
    for (const root of ROOTS) {
      for (const quality of ARPEGGIO_TYPE_ORDER) {
        let state: ArpeggiosState = { ...createInitialArpeggiosState(root), quality };
        for (let i = 0; i < 8; i++) {
          expect(decodeArpeggios(encodeArpeggios(state))).toEqual(state);
          state = arpeggiosReducer(state, { type: 'NEXT' });
        }
      }
    }
  });

  it('falls back to the defaults on junk', () => {
    expect(
      decodeArpeggios(new URLSearchParams('key=zz&type=foo&shapes=x,y&at=99&neck=7&notes=no'))
    ).toEqual(createInitialArpeggiosState());
  });

  it('snaps a fret to the nearest real position', () => {
    expect(decodeArpeggios(new URLSearchParams('at=9')).anchorFret).toBe(8);
  });
});

describe('arpeggioChordName', () => {
  it('spells triads out and writes sevenths as chord symbols', () => {
    expect(arpeggioChordName(9, 'minor')).toBe('A minor');
    expect(arpeggioChordName(0, 'augmented')).toBe('C augmented');
    expect(arpeggioChordName(9, 'min7')).toBe('Am7');
    expect(arpeggioChordName(0, 'dom7')).toBe('C7');
  });
});
