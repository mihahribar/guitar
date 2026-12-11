import { describe, it, expect } from 'vitest';
import { chordName, recognise } from './recognise';
import type { Reading } from './recognise';
import { findVoicings, nearestShape, shapePosition } from '@/shared/utils/chordShapes';
import { CHORD_TYPES } from '@/shared/constants/chordTypes';
import { CHORD_NOTE_NAMES } from '../constants/noteNames';
import { encodeFrets, parseFrets } from './urlState';

function primaryReading(written: string): Reading {
  const result = recognise(parseFrets(written)!);
  if (result.kind !== 'chord') throw new Error(`expected a chord, got ${result.kind}`);
  return result.readings[0];
}

const voicingsOf = (written: string) => findVoicings(primaryReading(written)).map(encodeFrets);

describe('findVoicings', () => {
  it('walks C through all five CAGED shapes up the neck', () => {
    const voicings = voicingsOf('x32010');
    const cagedOrder = ['x32010', 'x35553', '875558', '8-10-10-9-8-8', 'x-x-10-12-13-12'];
    const indexes = cagedOrder.map((shape) => voicings.indexOf(shape));
    expect(indexes).not.toContain(-1);
    expect(indexes).toEqual([...indexes].sort((a, b) => a - b));
  });

  it('starts with the open chord when there is one', () => {
    expect(voicingsOf('xx0232')[0]).toBe('xx0232');
    expect(voicingsOf('x02210')[0]).toBe('x02210');
    expect(voicingsOf('x32000')[0]).toBe('x32000');
  });

  it('keeps one voicing per position, lowest first', () => {
    const positions = findVoicings(primaryReading('x32310')).map(shapePosition);
    expect(positions).toEqual([...new Set(positions)].sort((a, b) => a - b));
  });

  it.each(['x32010', 'x02210', 'x32310', '032010', 'x3x355', 'x3234x', 'xx1212'])(
    'names every voicing of %s the same chord',
    (written) => {
      const reading = primaryReading(written);
      for (const shape of findVoicings(reading)) {
        const result = recognise(shape);
        const names = result.kind === 'chord' ? result.readings.map((r) => r.name) : [];
        expect(names, encodeFrets(shape)).toContain(reading.name);
      }
    }
  );

  it('keeps a slash chord bass in every voicing', () => {
    for (const shape of findVoicings(primaryReading('032010'))) {
      const result = recognise(shape);
      expect(result.kind === 'chord' && result.readings[0].bass, encodeFrets(shape)).toBe(4);
    }
  });
});

describe('every chord type', () => {
  it.each(CHORD_TYPES.map((type) => [type.suffix || 'major', type] as const))(
    '%s has a voicing on every root that recognise names back',
    (_, type) => {
      for (let root = 0; root < 12; root++) {
        const voicings = findVoicings({ root, type, bass: root });
        const name = `${CHORD_NOTE_NAMES[root]}${type.suffix}`;
        expect(voicings.length, name).toBeGreaterThan(0);
        const result = recognise(voicings[0]);
        const names = result.kind === 'chord' ? result.readings.map((r) => r.name) : [];
        expect(names, name).toContain(name);
      }
    }
  );
});

describe('nearestShape', () => {
  const cVoicings = findVoicings(primaryReading('x32010'));

  it('keeps the place on the neck', () => {
    expect(encodeFrets(nearestShape(cVoicings, 8)!)).toBe('8-10-10-9-8-8');
  });

  it('treats an open shape as fret 1', () => {
    expect(encodeFrets(nearestShape(cVoicings, 1)!)).toBe('x32010');
  });

  it('breaks a tie toward the nut', () => {
    // C voicings sit at 3 and 5; fret 4 is one away from both
    expect(encodeFrets(nearestShape(cVoicings, 4)!)).toBe('x35553');
  });

  it('has nothing to offer for no voicings', () => {
    expect(nearestShape([], 5)).toBeUndefined();
  });
});

describe('chordName', () => {
  it('spells roots with flats and adds a slash bass', () => {
    expect(chordName(10, '7', 10)).toBe('Bb7');
    expect(chordName(9, 'm7', 0)).toBe('Am7/C');
  });
});

describe('shapePosition', () => {
  it('puts a shape with an open string in open position', () => {
    expect(shapePosition(parseFrets('x32010')!)).toBe(0);
  });

  it('is the lowest fretted fret otherwise', () => {
    expect(shapePosition(parseFrets('x35553')!)).toBe(3);
    expect(shapePosition(parseFrets('x-x-10-12-13-12')!)).toBe(10);
  });
});
