import { useMemo } from 'react';
import type { Voicing } from '@/shared/types/voicing';
import { centerFret, fretKey, fretSpan } from '@/shared/utils/fretPositions';
import { buildNeckDots, type PatternNote } from '@/shared/utils/neckDots';
import { FAMILIES } from '../system';
import { chordInKey, type KeyChord } from '../utils/harmony';
import { MIN_CHORDS, type ProgressionState } from '../utils/progressionState';
import { voiceLeadLoop } from '../utils/voiceLeading';

/**
 * The voice-led progression and the neck to draw: the current chord as solid
 * dots, coloured by inversion or CAGED shape.
 */
export function useProgressionLogic(state: ProgressionState) {
  const { key, mode, family, degrees, stringSet, startFret, step } = state;
  const info = FAMILIES[family];

  const chords: KeyChord[] = useMemo(
    () => degrees.map((degree) => chordInKey(key, mode, degree, family)),
    [key, mode, degrees, family]
  );

  const path: Voicing[] = useMemo(() => {
    const sequences = chords.map((chord) => info.sequence(chord, stringSet));
    const start = sequences[0]?.find((voicing) => voicing.position === startFret);
    return start ? voiceLeadLoop(sequences, start, info.moveCost) : [];
  }, [chords, info, stringSet, startFret]);

  const isDraft = degrees.length < MIN_CHORDS;
  const current = path[step];
  const currentChord = chords[step];

  // The current chord as solid dots in its inversion's or shape's colour, never ringed as key notes
  const neck = useMemo(() => {
    const pattern = new Map<string, PatternNote>();
    if (current && currentChord) {
      for (const note of current.notes) {
        pattern.set(fretKey(note.stringIndex, note.fret), {
          colors: [info.inversions[current.inversion].color],
          label: currentChord.info.toneLabels[note.tone],
          description: currentChord.name,
        });
      }
    }
    return buildNeckDots({ pattern });
  }, [current, currentChord, info]);

  const scrollToFret = useMemo(
    () => centerFret(fretSpan(current?.notes.map((note) => note.fret) ?? [])),
    [current]
  );

  return {
    chords,
    inversions: info.inversions,
    describe: info.describe,
    current,
    currentChord,
    isDraft,
    neck,
    scrollToFret,
  };
}
