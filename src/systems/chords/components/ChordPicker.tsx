/**
 * Chord Picker Component
 *
 * The dictionary side of the chords page: pick a root, a type and a bass note,
 * and the box loads that chord. The selects always show the chord the box
 * plays, so tapping the box updates them, and they show "—" when the shape
 * names no chord.
 */

import { useState } from 'react';
import { CHORD_NOTE_NAMES } from '@/shared/utils/musicTheory';
import { CHORD_TYPES } from '../constants/chordTypes';
import { chordName } from '../utils/recognise';
import type { ChordSpec, Reading } from '../utils/recognise';

interface ChordPickerProps {
  active: Reading | undefined;
  /** Loads the chord; false when no playable shape exists for it */
  onPick: (spec: ChordSpec) => boolean;
}

const NONE = '';

const selectClass =
  'w-full px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100';
const labelClass = 'flex-1 min-w-0 space-y-1 text-xs text-gray-600 dark:text-gray-400';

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
    <div className="space-y-2">
      <div className="flex gap-3">
        <label className={labelClass}>
          <span>Root</span>
          <select
            className={selectClass}
            value={active ? String(active.root) : NONE}
            onChange={(event) => {
              const next = Number(event.target.value);
              pick({ root: next, type, bass: next });
            }}
          >
            {!active && <option value={NONE}>—</option>}
            {CHORD_NOTE_NAMES.map((name, pitchClass) => (
              <option key={name} value={pitchClass}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          <span>Type</span>
          <select
            className={selectClass}
            value={active ? String(CHORD_TYPES.indexOf(active.type)) : NONE}
            onChange={(event) =>
              pick({ root, type: CHORD_TYPES[Number(event.target.value)], bass: root })
            }
          >
            {!active && <option value={NONE}>—</option>}
            {CHORD_TYPES.map((chordType, index) => (
              <option key={chordType.suffix} value={index}>
                {chordType.suffix || 'major'}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          <span>Bass</span>
          <select
            className={selectClass}
            value={active ? String(active.bass) : NONE}
            onChange={(event) => pick({ root, type, bass: Number(event.target.value) })}
          >
            {!active && <option value={NONE}>—</option>}
            {bassOptions.map((pitchClass) => (
              <option key={pitchClass} value={pitchClass}>
                {pitchClass === root ? 'Root' : `/${CHORD_NOTE_NAMES[pitchClass]}`}
              </option>
            ))}
          </select>
        </label>
      </div>
      {unplayable && (
        <p role="status" className="text-sm text-amber-700 dark:text-amber-400">
          No playable shape for {unplayable}.
        </p>
      )}
    </div>
  );
}

export default ChordPicker;
