import { useCallback, useMemo, type CSSProperties } from 'react';
import type { Voicing } from '@/shared/types/voicing';
import { centerFret, fretKey, fretSpan } from '@/shared/utils/fretPositions';
import { FAMILIES } from '../system';
import { chordInKey, type KeyChord } from '../utils/harmony';
import { MIN_CHORDS, type ProgressionState } from '../utils/progressionState';
import { voiceLeadLoop } from '../utils/voiceLeading';

/** One dot on the fretboard and the part it plays */
interface Dot {
  /** Chord tone label, e.g. "R" or "♭7" */
  label: string;
  style: CSSProperties;
  description: string;
}

/**
 * The voice-led progression and the fretboard callbacks: the current chord as
 * solid dots, coloured by inversion or CAGED shape.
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

  const dots = useMemo(() => {
    const map = new Map<string, Dot>();
    if (!current || !currentChord) return map;
    for (const note of current.notes) {
      map.set(fretKey(note.stringIndex, note.fret), {
        label: currentChord.info.toneLabels[note.tone],
        style: { backgroundColor: info.inversions[current.inversion].color },
        description: currentChord.name,
      });
    }
    return map;
  }, [current, currentChord, info]);

  const dot = useCallback(
    (stringIndex: number, fret: number) => dots.get(fretKey(stringIndex, fret)),
    [dots]
  );

  const shouldShowDot = useCallback(
    (stringIndex: number, fret: number) => dot(stringIndex, fret) !== undefined,
    [dot]
  );
  const getDotStyle = useCallback(
    (stringIndex: number, fret: number) => dot(stringIndex, fret)?.style,
    [dot]
  );
  const getDotLabel = useCallback(
    (stringIndex: number, fret: number) => dot(stringIndex, fret)?.label,
    [dot]
  );
  const getDotDescription = useCallback(
    (stringIndex: number, fret: number) => dot(stringIndex, fret)?.description,
    [dot]
  );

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
    shouldShowDot,
    getDotStyle,
    getDotLabel,
    getDotDescription,
    scrollToFret,
  };
}
