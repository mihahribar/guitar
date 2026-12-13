import { describe, expect, it } from 'vitest';
import { buildNeckDots, positionsWhere, type PatternNote } from './neckDots';
import { fretKey } from './fretPositions';

const HERE = fretKey(2, 5);
const RED: PatternNote = { colors: ['red'] };

describe('buildNeckDots', () => {
  it('draws nothing where no layer has a note', () => {
    expect(buildNeckDots({ pattern: new Map() }).size).toBe(0);
  });

  it('draws a pattern note in its colours, with no rings of its own', () => {
    const dots = buildNeckDots({ pattern: new Map([[HERE, { colors: ['red', 'blue'] }]]) });
    expect(dots.get(HERE)).toEqual({
      body: 'pattern',
      colors: ['red', 'blue'],
      label: undefined,
      text: '',
      rings: { key: false, overlay: false, scale: false },
      description: undefined,
    });
  });

  it('draws a key note with its mark and a key ring', () => {
    const dot = buildNeckDots({ pattern: new Map([[HERE, { ...RED, key: 'M' }]]) }).get(HERE);
    expect(dot).toMatchObject({ text: 'M', label: undefined, rings: { key: true } });
  });

  it('draws the label in place of the key mark', () => {
    const dot = buildNeckDots({
      pattern: new Map([[HERE, { ...RED, key: 'R', label: '♭3' }]]),
    }).get(HERE);
    expect(dot).toMatchObject({ text: '♭3', label: '♭3', rings: { key: true } });
  });

  it('rings a pattern note with every overlay it covers', () => {
    const dot = buildNeckDots({
      pattern: new Map([[HERE, RED]]),
      accent: new Map([[HERE, { label: '♭5', name: 'Blue note' }]]),
      overlay: new Set([HERE]),
      scale: new Set([HERE]),
    }).get(HERE);
    expect(dot).toMatchObject({
      body: 'pattern',
      rings: { key: false, overlay: true, scale: true },
    });
  });

  it('draws an accent over the overlay, ringed only by the scale', () => {
    const dot = buildNeckDots({
      pattern: new Map(),
      accent: new Map([[HERE, { label: '♭5', name: 'Blue note' }]]),
      overlay: new Set([HERE]),
      scale: new Set([HERE]),
    }).get(HERE);
    expect(dot).toEqual({
      body: 'accent',
      label: '♭5',
      name: 'Blue note',
      rings: { key: false, overlay: false, scale: true },
    });
  });

  it('draws the overlay over the scale, ringed by it', () => {
    const dot = buildNeckDots({
      pattern: new Map(),
      overlay: new Set([HERE]),
      scale: new Set([HERE]),
    }).get(HERE);
    expect(dot).toEqual({ body: 'overlay', rings: { key: false, overlay: false, scale: true } });
  });

  it('draws a scale note alone', () => {
    const dot = buildNeckDots({ pattern: new Map(), scale: new Set([HERE]) }).get(HERE);
    expect(dot).toEqual({ body: 'scale', rings: { key: false, overlay: false, scale: false } });
  });

  it('keeps a pattern note’s description', () => {
    const dot = buildNeckDots({
      pattern: new Map([[HERE, { ...RED, description: 'Dm (ii)' }]]),
    }).get(HERE);
    expect(dot).toMatchObject({ description: 'Dm (ii)' });
  });
});

describe('positionsWhere', () => {
  it('sweeps every string from the open string to the last fret', () => {
    expect(positionsWhere(() => true).size).toBe(6 * 22);
  });

  it('keeps only the positions that pass', () => {
    expect([
      ...positionsWhere((stringIndex, fret) => stringIndex === 0 && fret % 12 === 0),
    ]).toEqual(['0-0', '0-12']);
  });
});
