/**
 * The five major CAGED shapes, shared by the CAGED page and the arpeggio
 * positions built from their fret windows.
 */

import type { CAGEDShapeData } from '@/shared/types/caged';
import type { ChromaticValues } from '@/shared/types/core';

// Major chord patterns
export const CAGED_SHAPE_DATA: CAGEDShapeData = {
  C: {
    name: 'C Shape',
    color: '#FF6B6B',
    pattern: [0, 1, 0, 2, 3, -1],
    fingers: [0, 1, 0, 2, 3, -1],
    keyNotes: [4],
    rootNotes: [4],
  },
  A: {
    name: 'A Shape',
    color: '#4ECDC4',
    pattern: [0, 2, 2, 2, 0, -1],
    fingers: [0, 4, 3, 2, 0, -1],
    keyNotes: [4],
    rootNotes: [4],
  },
  G: {
    name: 'G Shape',
    color: '#45B7D1',
    pattern: [3, 0, 0, 0, 2, 3],
    fingers: [4, -1, 0, 0, 2, 3],
    keyNotes: [0, 5],
    rootNotes: [0, 5],
  },
  E: {
    name: 'E Shape',
    color: '#96CEB4',
    pattern: [0, 0, 1, 2, 2, 0],
    fingers: [0, 0, 1, 3, 2, 0],
    keyNotes: [0, 5],
    rootNotes: [0, 5],
  },
  D: {
    name: 'D Shape',
    color: '#FECA57',
    pattern: [2, 3, 2, 0, -1, -1],
    fingers: [2, 3, 1, 0, -1, -1],
    keyNotes: [3],
    rootNotes: [3],
  },
};

// Pitch class of each shape's open-chord root (the C shape is rooted on C, and so on).
// A shape moves (root - this) mod 12 frets to play any other root.
export const CHROMATIC_VALUES: ChromaticValues = {
  C: 0,
  A: 9,
  G: 7,
  E: 4,
  D: 2,
};

// Complete CAGED sequence order — canonical iteration order for the five shapes.
export const FULL_CAGED_SEQUENCE = ['C', 'A', 'G', 'E', 'D'] as const;
