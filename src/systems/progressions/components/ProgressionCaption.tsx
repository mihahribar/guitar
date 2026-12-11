import type { InversionInfo, Voicing } from '@/shared/types/voicing';
import { fretSpan } from '@/shared/utils/fretPositions';
import type { KeyChord } from '../utils/harmony';

interface ProgressionCaptionProps {
  /** Key as shown, e.g. "C major" */
  keyName: string;
  chord: KeyChord | undefined;
  voicing: Voicing | undefined;
  inversions: readonly InversionInfo[];
  /** The kind of voicing as the caption words it, e.g. "1st inversion" or "E shape" */
  describe: (kind: InversionInfo) => string;
}

/**
 * One line naming the chord on the neck, with a dot in the colour of its
 * inversion or CAGED shape, as the pattern pages do:
 * "Dm (ii) in C major, 1st inversion, frets 2–3" or "F (IV) in C major, E Shape, frets 1–3"
 */
export default function ProgressionCaption({
  keyName,
  chord,
  voicing,
  inversions,
  describe,
}: ProgressionCaptionProps) {
  if (!chord || !voicing) return null;
  const inversion = inversions[voicing.inversion];
  const [low, high] = fretSpan(voicing.notes.map((note) => note.fret)) ?? [0, 0];

  return (
    <span>
      <span
        className="inline-block w-3 h-3 rounded-full mr-1.5 align-middle"
        style={{ backgroundColor: inversion.color }}
        aria-hidden="true"
      />
      {chord.name} ({chord.numeral}) in {keyName}, {describe(inversion)}, frets {low}–{high}
    </span>
  );
}
