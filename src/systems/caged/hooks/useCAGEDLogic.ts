import { useMemo } from 'react';
import type { ChordQuality } from '@/shared/types/core';
import type { CAGEDPosition, ScaleType } from '../types';
import { CAGED_SHAPES_BY_QUALITY } from '../constants';
import { CHROMATIC_VALUES } from '@/shared/constants/cagedShapes';
import { BLUE_NOTE, SCALE_DEFINITIONS } from '../constants/scales';
import {
  getNoteNameAtFret,
  shouldShowNoteName,
  isPentatonicNote,
  getPentatonicPositions,
  isScaleNote,
  getScalePositions,
} from '@/shared/utils/musicTheory';
import { getPentatonicIntervals } from '@/shared/utils/chordUtils';
import { shapeFret } from '@/shared/utils/cagedPositions';
import { createSplitColorStyle } from '@/shared/utils/splitColor';

/**
 * Custom hook for managing CAGED chord system logic and calculations
 *
 * Provides fretboard positioning, shape calculations, and visual styling
 * for guitar chord patterns. Handles both major and minor chord qualities
 * with support for pentatonic scale overlays and gradient blending for
 * overlapping chord shapes.
 *
 * @param root - Pitch class of the chord root (0 = C … 11 = B) to build patterns from
 * @param chordQuality - Major or minor chord quality affecting interval patterns
 * @param cagedSequence - Array of shapes in CAGED sequence order for display
 *
 * @returns Object containing:
 *   - shapePositions: Calculated fret positions for each CAGED shape
 *   - getShapeFret: Function to get fret number for specific shape at string
 *   - getShapesAtPosition: Function to get overlapping shapes at fret position
 *   - createGradientStyle: Function to generate CSS for multiple overlapping shapes
 *   - isPentatonicNote: Function to check pentatonic scale membership
 *   - getPentatonicPositions: Array of all pentatonic note positions on fretboard
 *   - getNoteNameAtFret: Function to get note name at specific string/fret
 *   - shouldShowNoteName: Function to check if note should be displayed (naturals only)
 *
 * @example
 * ```typescript
 * const { shapePositions, getShapeFret, createGradientStyle } = useCAGEDLogic(0, 'major', cagedSequence);
 *
 * // Get the C shape fret on the high E string (string 0)
 * const fret = getShapeFret('C', 0, shapePositions['C']);
 *
 * // Create gradient style for overlapping shapes
 * const style = createGradientStyle(['C', 'A']);
 * ```
 *
 * @performance Expensive calculations are memoized based on chord and quality changes.
 * Shape position calculations and pentatonic note filtering use useMemo for optimization.
 *
 * @musicTheory
 * The CAGED system uses 5 moveable chord shapes that can be positioned anywhere on the neck.
 * - Major chord intervals: Root(0), Major Third(4), Perfect Fifth(7)
 * - Minor chord intervals: Root(0), Minor Third(3), Perfect Fifth(7)
 * - Pentatonic scales: Major (0,2,4,7,9) and Minor (0,3,5,7,10) intervals from root
 * - Shape transposition: Each shape pattern is offset by the chromatic distance to target chord
 */
export function useCAGEDLogic(
  root: number,
  chordQuality: ChordQuality,
  cagedSequence: readonly CAGEDPosition[],
  selectedScale: ScaleType = 'major'
) {
  // Get the appropriate shape data based on chord quality (major vs minor patterns)
  const shapeData = useMemo(() => CAGED_SHAPES_BY_QUALITY[chordQuality], [chordQuality]);

  // Calculate fret positions for each CAGED shape relative to the selected chord
  const shapePositions = useMemo(() => {
    const positions: { [key: string]: number } = {};

    // For each CAGED shape, calculate how many frets to move from its natural position
    // to match the selected chord. Uses modular arithmetic to handle octave wrapping.
    for (const [shapeKey, shapeRoot] of Object.entries(CHROMATIC_VALUES)) {
      // Calculate chromatic distance: (target - origin + 12) % 12
      // +12 ensures positive result, %12 wraps to single octave
      positions[shapeKey] = (root - shapeRoot + 12) % 12;
    }

    return positions;
  }, [root]);

  /**
   * Calculate the actual fret number for a CAGED shape at a specific string
   * @param shapeKey - CAGED shape letter (C, A, G, E, D)
   * @param stringIndex - Guitar string index (0 = high E, 5 = low E)
   * @param basePosition - Base fret position for this shape
   * @returns Fret number to play, or -1 if string not played
   */
  const getShapeFret = useMemo(
    () => (shapeKey: string, stringIndex: number, basePosition: number) =>
      shapeFret(shapeData[shapeKey].pattern[stringIndex], basePosition),
    [shapeData]
  );

  const getShapesAtPosition = useMemo(
    () => (stringIndex: number, fretNumber: number) => {
      const shapesHere: string[] = [];
      // Iterate the full tuple sequence so octave-up repeats are honored too.
      for (const { shape, basePosition } of cagedSequence) {
        const shapeFret = getShapeFret(shape, stringIndex, basePosition);
        // shapeFret >= 0 keeps open strings (fret 0); -1 means the string is muted.
        if (shapeFret === fretNumber && shapeFret >= 0 && !shapesHere.includes(shape)) {
          shapesHere.push(shape);
        }
      }
      return shapesHere;
    },
    [cagedSequence, getShapeFret]
  );

  /**
   * Generate CSS styling for overlapping CAGED shapes using gradients
   * @param shapes - Array of shape keys that overlap at this position
   * @returns CSS style object with appropriate background
   */
  const createGradientStyle = useMemo(
    () => (shapes: string[]) =>
      createSplitColorStyle(shapes.map((shape) => shapeData[shape].color)),
    [shapeData]
  );

  // Use shared pentatonic logic
  const isPentatonicNoteAtPosition = useMemo(() => {
    const intervals = getPentatonicIntervals(chordQuality);

    return (stringIndex: number, fretNumber: number) => {
      return isPentatonicNote(stringIndex, fretNumber, root, intervals);
    };
  }, [root, chordQuality]);

  // The blue note added by the Blues option: ♭5 over minor, ♭3 over major
  const isBlueNoteAtPosition = useMemo(() => {
    const intervals = [BLUE_NOTE[chordQuality].interval];

    return (stringIndex: number, fretNumber: number) => {
      return isPentatonicNote(stringIndex, fretNumber, root, intervals);
    };
  }, [root, chordQuality]);

  // Scale note detection using selected scale type
  const isScaleNoteAtPosition = useMemo(() => {
    const intervals = SCALE_DEFINITIONS[selectedScale].intervals;

    return (stringIndex: number, fretNumber: number) => {
      return isScaleNote(stringIndex, fretNumber, root, intervals);
    };
  }, [root, selectedScale]);

  // All scale positions across the fretboard
  const allScalePositions = useMemo(() => {
    const intervals = SCALE_DEFINITIONS[selectedScale].intervals;
    return getScalePositions(root, intervals);
  }, [root, selectedScale]);

  // Use shared pentatonic positions utility
  const allPentatonicPositions = useMemo(() => {
    const intervals = getPentatonicIntervals(chordQuality);
    return getPentatonicPositions(root, intervals);
  }, [root, chordQuality]);

  return {
    shapePositions,
    getShapeFret,
    getShapesAtPosition,
    createGradientStyle,
    isPentatonicNote: isPentatonicNoteAtPosition,
    getPentatonicPositions: allPentatonicPositions,
    isBlueNote: isBlueNoteAtPosition,
    isScaleNote: isScaleNoteAtPosition,
    getScalePositions: allScalePositions,
    getNoteNameAtFret,
    shouldShowNoteName,
  };
}
