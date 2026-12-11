/**
 * CAGED shape types, shared by the CAGED page and the arpeggio positions.
 */

import type { ChordType, MusicShape, ShapesByQuality } from './core';

/**
 * Individual CAGED chord shape definition
 */
interface CAGEDShape extends MusicShape {
  /** Finger positions for playing the shape (0 = open, 1-4 = fingers) */
  fingers: readonly number[];
  /** String indices that contain the root note of the chord */
  rootNotes: readonly number[];
}

/**
 * Collection of CAGED shapes indexed by shape letter
 */
export interface CAGEDShapeData {
  [key: string]: CAGEDShape;
}

/**
 * CAGED shapes organized by chord quality (major/minor)
 */
export interface CAGEDShapesByQuality extends ShapesByQuality {
  major: CAGEDShapeData;
  minor: CAGEDShapeData;
}

/**
 * A single playable position in the CAGED sequence: a chord shape together with the
 * fret it's anchored at. The same shape can appear at multiple positions on a 21-fret
 * neck (e.g. G shape at fret 0 and again at fret 12).
 */
export interface CAGEDPosition {
  /** Which CAGED shape (C/A/G/E/D) */
  shape: ChordType;
  /** Base fret the shape is anchored at (0 = open form) */
  basePosition: number;
}
