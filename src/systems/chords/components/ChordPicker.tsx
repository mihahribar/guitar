/**
 * Chord Picker Component
 *
 * The dictionary side of the chords page: pick a root, a type and a bass note,
 * and the box loads that chord. The selects always show the chord the box
 * plays, so tapping the box updates them, and they show "—" when the shape
 * names no chord.
 */

import { useState } from 'react';
import type { ReactNode } from 'react';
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

/**
 * A select styled like the CAGED and voicing pages: a rounded, shadowed pill
 * in solid colour with a white chevron. Blue matches the dots in the chord box.
 */
function PickerSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col items-center gap-2">
      <span className="text-xs text-gray-600 dark:text-gray-400">{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="appearance-none rounded-lg px-4 py-2 pr-8 bg-blue-600 dark:bg-blue-500 text-white font-medium focus:ring-2 focus:ring-white focus:outline-none cursor-pointer border-none shadow-md transition-all duration-200"
        >
          {children}
        </select>
        <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
          <svg
            className="w-4 h-4 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </span>
    </label>
  );
}

const optionClass = 'bg-gray-800 text-white';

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
      <div className="flex flex-wrap items-start justify-center gap-6">
        <PickerSelect
          label="Root"
          value={active ? String(active.root) : NONE}
          onChange={(value) => pick({ root: Number(value), type, bass: Number(value) })}
        >
          {!active && (
            <option value={NONE} className={optionClass}>
              —
            </option>
          )}
          {CHORD_NOTE_NAMES.map((name, pitchClass) => (
            <option key={name} value={pitchClass} className={optionClass}>
              {name}
            </option>
          ))}
        </PickerSelect>
        <PickerSelect
          label="Type"
          value={active ? String(CHORD_TYPES.indexOf(active.type)) : NONE}
          onChange={(value) => pick({ root, type: CHORD_TYPES[Number(value)], bass: root })}
        >
          {!active && (
            <option value={NONE} className={optionClass}>
              —
            </option>
          )}
          {CHORD_TYPES.map((chordType, index) => (
            <option key={chordType.suffix} value={index} className={optionClass}>
              {chordType.suffix || 'major'}
            </option>
          ))}
        </PickerSelect>
        <PickerSelect
          label="Bass"
          value={active ? String(active.bass) : NONE}
          onChange={(value) => pick({ root, type, bass: Number(value) })}
        >
          {!active && (
            <option value={NONE} className={optionClass}>
              —
            </option>
          )}
          {bassOptions.map((pitchClass) => (
            <option key={pitchClass} value={pitchClass} className={optionClass}>
              {pitchClass === root ? 'Root' : `/${CHORD_NOTE_NAMES[pitchClass]}`}
            </option>
          ))}
        </PickerSelect>
      </div>
      {unplayable && (
        <p role="status" className="text-center text-sm text-amber-700 dark:text-amber-400">
          No playable shape for {unplayable}.
        </p>
      )}
    </div>
  );
}

export default ChordPicker;
