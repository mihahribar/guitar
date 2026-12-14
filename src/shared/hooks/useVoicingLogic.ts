import { useMemo } from 'react';
import type { VoicingSelection, VoicingSystem } from '../types/voicing';
import { centerFret, coverageMap, fretSpan } from '../utils/fretPositions';
import { getNoteAtFret } from '../utils/musicTheory';
import { buildNeckDots, type PatternNote } from '../utils/neckDots';
import { chordToneLabel, visibleVoicings } from '../utils/voicings';

/**
 * Derived voicing data and the neck to draw for the current state.
 */
export function useVoicingLogic<Q extends string, I extends number, S extends string | number>(
  system: VoicingSystem<Q, I, S>,
  state: VoicingSelection<Q, I, S>
) {
  const { root, quality, stringSets, inversions, anchorFret, wholeNeck, fretCount } = state;
  const { buildSequence } = system.url.selection;

  const sequences = useMemo(
    () => stringSets.map((set) => buildSequence(root, quality, set, fretCount)),
    [buildSequence, root, quality, stringSets, fretCount]
  );

  const voicings = useMemo(
    () =>
      sequences.flatMap((sequence) => visibleVoicings(sequence, inversions, anchorFret, wholeNeck)),
    [sequences, inversions, anchorFret, wholeNeck]
  );

  // Every voicing note in its inversions' colours, labelled with its chord tone
  const neck = useMemo(() => {
    const pattern = new Map<string, PatternNote>();
    const chord = system.qualities[quality];
    for (const [key, ids] of coverageMap(voicings, (voicing) => voicing.inversion)) {
      const [stringIndex, fret] = key.split('-').map(Number);
      const pitchClass = getNoteAtFret(stringIndex, fret);
      pattern.set(key, {
        colors: ids.map((inversion) => system.inversions[inversion].color),
        label: chordToneLabel(chord, root, pitchClass),
        key: pitchClass === root ? 'R' : undefined,
      });
    }
    return buildNeckDots({ pattern });
  }, [voicings, system, quality, root]);

  const fretRange = useMemo(
    () => fretSpan(voicings.flatMap((voicing) => voicing.notes.map((note) => note.fret))),
    [voicings]
  );

  const scrollToFret = wholeNeck ? undefined : centerFret(fretRange);

  return {
    fretRange,
    neck,
    scrollToFret,
  };
}
