import { CAGED_SHAPES_BY_QUALITY } from '@/shared/constants/cagedShapes';
import { useMemo } from 'react';
import type { ChordQuality } from '@/shared/types/core';
import type { CAGEDPosition, ScaleType } from '../types';
import { BLUE_NOTE, SCALE_DEFINITIONS } from '../constants/scales';
import { getNoteNameAtFret, shouldShowNoteName } from '@/shared/utils/musicTheory';
import { getPentatonicIntervals, isScaleNote } from '../utils/scaleNotes';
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
 *   - getShapeFret: Function to get fret number for specific shape at string
 *   - getShapesAtPosition: Function to get overlapping shapes at fret position
 *   - createGradientStyle: Function to generate CSS for multiple overlapping shapes
 *   - isPentatonicNote: Function to check pentatonic scale membership
 *   - isBlueNote, isScaleNote: Functions to check the blue note and the selected scale
 *   - getNoteNameAtFret: Function to get note name at specific string/fret
 *   - shouldShowNoteName: Function to check if note should be displayed (naturals only)
 *
 * @example
 * ```typescript
 * const { getShapeFret, createGradientStyle } = useCAGEDLogic(0, 'major', cagedSequence);
 *
 * // Get the C shape fret on the high E string (string 0), with the shape at fret 0
 * const fret = getShapeFret('C', 0, 0);
 *
 * // Create gradient style for overlapping shapes
 * const style = createGradientStyle(['C', 'A']);
 * ```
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
      return isScaleNote(stringIndex, fretNumber, root, intervals);
    };
  }, [root, chordQuality]);

  // The blue note added by the Blues option: ♭5 over minor, ♭3 over major
  const isBlueNoteAtPosition = useMemo(() => {
    const intervals = [BLUE_NOTE[chordQuality].interval];

    return (stringIndex: number, fretNumber: number) => {
      return isScaleNote(stringIndex, fretNumber, root, intervals);
    };
  }, [root, chordQuality]);

  // Scale note detection using selected scale type
  const isScaleNoteAtPosition = useMemo(() => {
    const intervals = SCALE_DEFINITIONS[selectedScale].intervals;

    return (stringIndex: number, fretNumber: number) => {
      return isScaleNote(stringIndex, fretNumber, root, intervals);
    };
  }, [root, selectedScale]);

  return {
    getShapeFret,
    getShapesAtPosition,
    createGradientStyle,
    isPentatonicNote: isPentatonicNoteAtPosition,
    isBlueNote: isBlueNoteAtPosition,
    isScaleNote: isScaleNoteAtPosition,
    getNoteNameAtFret,
    shouldShowNoteName,
  };
}
