/**
 * CAGED system specific types
 *
 * These types are specific to the CAGED chord system implementation
 * and extend the shared core types for CAGED-specific functionality.
 */

import type { ChordQuality, ShapesByQuality } from '@/shared/types/core';
import type { CAGEDPosition, CAGEDShapeData } from '@/shared/types/caged';
import type { ScaleType } from '../constants/scales';

// Re-export shared types for CAGED system use
export type { ChordQuality, ScaleType, CAGEDPosition, CAGEDShapeData };

/**
 * CAGED shapes organized by chord quality (major/minor)
 */
export interface CAGEDShapesByQuality extends ShapesByQuality {
  /** Major chord shape patterns */
  major: CAGEDShapeData;
  /** Minor chord shape patterns */
  minor: CAGEDShapeData;
}

/**
 * Pentatonic box pattern definition
 * Each box covers a specific fret range and has defined note positions
 */
interface PentatonicBoxPattern {
  /** Starting fret for this box pattern (relative to root position) */
  startFret: number;
  /** Ending fret for this box pattern (relative to root position) */
  endFret: number;
  /** Description of the box pattern */
  name: string;
}

/**
 * Pentatonic box patterns organized by quality and position
 */
export interface PentatonicBoxPatterns {
  major: {
    [position: number]: PentatonicBoxPattern;
  };
  minor: {
    [position: number]: PentatonicBoxPattern;
  };
}
