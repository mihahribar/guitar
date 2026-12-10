import { accidentals } from '@/shared/utils/accidentals';
import type { KeyMode } from '@/shared/utils/keys';
import { segmentClass } from '@/shared/components/voicing/styles';
import PillSelect from '@/shared/components/PillSelect';
import { FAMILIES, FAMILY_ORDER } from '../system';
import type { ProgressionActions } from '../hooks/useProgressionState';
import { KEY_NAMES } from '@/shared/utils/keys';
import { chordInKey, DEGREES, PRESETS } from '../utils/harmony';
import { MAX_CHORDS, type ProgressionState } from '../utils/progressionState';

const groupClass = 'flex flex-wrap justify-center bg-gray-200 dark:bg-gray-700 rounded-lg p-1';
const labelClass = 'text-xs text-gray-600 dark:text-gray-400';
const smallButtonClass =
  'px-3 py-1.5 text-sm rounded-md bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-40 disabled:cursor-default';

/** Every key of each mode, spelled as its key signature spells it (Bb, not A#) */
const KEY_OPTIONS = {
  major: KEY_NAMES.major.map((name, value) => ({ value, label: accidentals(name) })),
  minor: KEY_NAMES.minor.map((name, value) => ({ value, label: accidentals(name) })),
};

const MODES: readonly { mode: KeyMode; label: string }[] = [
  { mode: 'major', label: 'Major' },
  { mode: 'minor', label: 'Minor' },
];

/** Key and its quality, triads or 7ths, string set, presets and the progression builder */
export default function ProgressionControls({
  state,
  actions,
}: {
  state: ProgressionState;
  actions: ProgressionActions;
}) {
  const { key, mode, family, degrees, stringSet } = state;
  const progressionId = degrees.join('-');

  return (
    <div className="flex flex-col gap-6 mb-6">
      <div className="flex flex-wrap items-start justify-center gap-6">
        <div className="flex flex-col items-center gap-2">
          <span className={labelClass}>Key</span>
          <PillSelect
            value={key}
            options={KEY_OPTIONS[mode]}
            onChange={actions.setKey}
            ariaLabel={`Select the ${mode} key`}
          />
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className={labelClass}>Quality</span>
          <div className={groupClass} role="group" aria-label="Major or minor key">
            {MODES.map((option) => (
              <button
                type="button"
                key={option.mode}
                onClick={() => actions.setMode(option.mode)}
                className={segmentClass(
                  option.mode === mode,
                  option.mode === 'minor' ? 'minor' : 'quality'
                )}
                aria-pressed={option.mode === mode}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className={labelClass}>Chords</span>
          <div className={groupClass} role="group" aria-label="Triads or seventh chords">
            {FAMILY_ORDER.map((option) => (
              <button
                type="button"
                key={option}
                onClick={() => actions.setFamily(option)}
                className={segmentClass(option === family, 'chords')}
                aria-pressed={option === family}
              >
                {FAMILIES[option].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className={labelClass}>Strings</span>
          <div className={groupClass} role="group" aria-label="String set">
            {FAMILIES[family].stringSets.map((set) => (
              <button
                type="button"
                key={set.id}
                onClick={() => actions.setStringSet(set.id)}
                className={segmentClass(set.id === stringSet, 'strings')}
                aria-pressed={set.id === stringSet}
                aria-label={set.ariaLabel}
                title={`${set.ariaLabel} (↑↓)`}
              >
                {set.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <span className={labelClass}>Progression</span>
        <div className={groupClass} role="group" aria-label="Common progressions">
          {PRESETS[mode].map((preset) => {
            const active = preset.degrees.join('-') === progressionId;
            return (
              <button
                type="button"
                key={preset.label}
                onClick={() => actions.setProgression(preset.degrees)}
                className={segmentClass(active, 'progression')}
                aria-pressed={active}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <span className={labelClass}>Build your own: tap chords to add them</span>
        <div
          className="flex flex-wrap justify-center gap-1.5"
          role="group"
          aria-label="Add a chord"
        >
          {DEGREES.map((degree) => {
            const chord = chordInKey(key, mode, degree, family);
            return (
              <button
                type="button"
                key={degree}
                onClick={() => actions.appendDegree(degree)}
                disabled={degrees.length >= MAX_CHORDS}
                className={`${smallButtonClass} flex flex-col items-center min-w-14`}
                aria-label={`Add ${chord.name}, ${chord.numeral}`}
              >
                <span className="font-medium">{chord.name}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">{chord.numeral}</span>
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={actions.removeLast}
            disabled={degrees.length === 0}
            className={smallButtonClass}
          >
            Remove last
          </button>
          <button
            type="button"
            onClick={actions.clear}
            disabled={degrees.length === 0}
            className={smallButtonClass}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
