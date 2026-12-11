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
 * solid dots, a ring on each note the next chord keeps, and the next chord's
 * other notes as dashed ghosts.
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
    return start ? voiceLeadLoop(sequences, start) : [];
  }, [chords, info, stringSet, startFret]);

  const isDraft = degrees.length < MIN_CHORDS;
  const current = path[step];
  const nextIndex = path.length > 0 ? (step + 1) % path.length : 0;
  const next = isDraft ? undefined : path[nextIndex];
  const currentChord = chords[step];
  const nextChord = isDraft ? undefined : chords[nextIndex];

  const dots = useMemo(() => {
    const map = new Map<string, Dot>();
    if (!current || !currentChord) return map;

    const nextKeys = new Set(next?.notes.map((n) => fretKey(n.stringIndex, n.fret)));
    for (const note of current.notes) {
      const dotKey = fretKey(note.stringIndex, note.fret);
      const held = nextKeys.has(dotKey);
      map.set(dotKey, {
        label: currentChord.info.toneLabels[note.tone],
        style: {
          backgroundColor: info.inversions[current.inversion].color,
          ...(held && { boxShadow: '0 0 0 3px var(--ring-key)' }),
        },
        description: `${currentChord.name}${held && nextChord ? `, held into ${nextChord.name}` : ''}`,
      });
    }

    if (next && nextChord) {
      const color = info.inversions[next.inversion].color;
      for (const note of next.notes) {
        const dotKey = fretKey(note.stringIndex, note.fret);
        if (map.has(dotKey)) continue;
        map.set(dotKey, {
          label: nextChord.info.toneLabels[note.tone],
          style: { backgroundColor: 'transparent', border: `2px dashed ${color}`, color },
          description: `next chord, ${nextChord.name}`,
        });
      }
    }
    return map;
  }, [current, next, currentChord, nextChord, info]);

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

  const scrollToFret = useMemo(() => {
    const shown = [current, next].filter((v): v is Voicing => !!v);
    return centerFret(fretSpan(shown.flatMap((voicing) => voicing.notes.map((note) => note.fret))));
  }, [current, next]);

  return {
    chords,
    inversions: info.inversions,
    current,
    currentChord,
    nextChord,
    isDraft,
    shouldShowDot,
    getDotStyle,
    getDotLabel,
    getDotDescription,
    scrollToFret,
  };
}
