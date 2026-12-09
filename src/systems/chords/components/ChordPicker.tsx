/**
 * Chord Picker Component
 *
 * The dictionary side of the chords page: pick a root, a type and a bass note,
 * and the box loads that chord. The selects always show the chord the box
 * plays, so tapping the box updates them, and they show "—" when the shape
 * names no chord.
 */

import { accidentals } from '@/shared/utils/accidentals';
import { useState } from 'react';
import PillSelect from '@/shared/components/PillSelect';
import { CHORD_NOTE_NAMES } from '../constants/noteNames';
import { CHORD_TYPES } from '../constants/chordTypes';
import { chordName } from '../utils/recognise';
import type { ChordSpec, Reading } from '../utils/recognise';

interface ChordPickerProps {
  active: Reading | undefined;
  /** Loads the chord; false when no playable shape exists for it */
  onPick: (spec: ChordSpec) => boolean;
}

/** Blue, as the dots in the chord box */
const PICKER_COLOR = 'bg-blue-600 dark:bg-blue-500';

const ROOT_CHOICES = CHORD_NOTE_NAMES.map((name, pitchClass) => ({
  value: pitchClass,
  label: accidentals(name),
}));
const TYPE_CHOICES = CHORD_TYPES.map((chordType, index) => ({
  value: index,
  label: accidentals(chordType.suffix) || 'major',
}));

function ChordPicker({ active, onPick }: ChordPickerProps) {
  // The failed pick, and the chord that was showing then; any later change hides the message
  const [failure, setFailure] = useState<{ name: string; shown: string | undefined } | null>(null);
  const unplayable = failure && failure.shown === active?.name ? failure.name : null;

  const root = active?.root ?? 0;
  const type = active?.type ?? CHORD_TYPES[0];
  const bassOptions = Object.keys(type.tones)
    .map(Number)
    .map((semitones) => (root + semitones) % 12);

  const pick = (spec: ChordSpec) => {
    const played = onPick(spec);
    setFailure(
      played
        ? null
        : { name: chordName(spec.root, spec.type.suffix, spec.bass), shown: active?.name }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start gap-4">
        <PillSelect
          label="Root"
          value={active?.root}
          options={ROOT_CHOICES}
          onChange={(value) => pick({ root: value, type, bass: value })}
          colorClass={PICKER_COLOR}
        />
        <PillSelect
          label="Type"
          value={active ? CHORD_TYPES.indexOf(active.type) : undefined}
          options={TYPE_CHOICES}
          onChange={(value) => pick({ root, type: CHORD_TYPES[value], bass: root })}
          colorClass={PICKER_COLOR}
        />
        <PillSelect
          label="Bass"
          value={active?.bass}
          options={bassOptions.map((pitchClass) => ({
            value: pitchClass,
            label: pitchClass === root ? 'Root' : `/${accidentals(CHORD_NOTE_NAMES[pitchClass])}`,
          }))}
          onChange={(value) => pick({ root, type, bass: value })}
          colorClass={PICKER_COLOR}
        />
      </div>
      {unplayable && (
        <p role="status" className="text-sm text-amber-700 dark:text-amber-400">
          No playable shape for {accidentals(unplayable)}.
        </p>
      )}
    </div>
  );
}

export default ChordPicker;
