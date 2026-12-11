/**
 * CAGED system specific types
 *
 * These types are specific to the CAGED chord system implementation
 * and extend the shared core types for CAGED-specific functionality.
 */

import type { ChordQuality } from '@/shared/types/core';
import type { CAGEDPosition } from '@/shared/types/caged';
import type { ScaleType } from '../constants/scales';

// Re-export shared types for CAGED system use
export type { ChordQuality, ScaleType, CAGEDPosition };

/**
 * Pentatonic box pattern definition
 * Each box covers a specific fret range and has defined note positions
 */
interface PentatonicBoxPattern {
  /** Starting fret for this box pattern (relative to root position) */
  startFret: number;
  /** Ending fret for this box pattern (relative to root position) */
  endFret: number;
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
