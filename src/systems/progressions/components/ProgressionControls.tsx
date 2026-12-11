import { accidentals } from '@/shared/utils/accidentals';
import type { KeyMode } from '@/shared/utils/keys';
import {
  fieldClass,
  fieldLabelClass,
  fieldRowClass,
  segmentClass,
  segmentGridClass,
} from '@/shared/components/voicing/styles';
import PillSelect from '@/shared/components/PillSelect';
import SegmentedSwitch from '@/shared/components/SegmentedSwitch';
import { FAMILIES, FAMILY_ORDER } from '../system';
import type { ProgressionActions } from '../hooks/useProgressionState';
import { KEY_NAMES } from '@/shared/utils/keys';
import { chordInKey, DEGREES, PRESETS } from '../utils/harmony';
import { MAX_CHORDS, type ProgressionState } from '../utils/progressionState';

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
      <div className={fieldRowClass}>
        <div className={fieldClass}>
          <span className={fieldLabelClass}>Key</span>
          <PillSelect
            value={key}
            options={KEY_OPTIONS[mode]}
            onChange={actions.setKey}
            ariaLabel={`Select the ${mode} key`}
          />
        </div>

        <SegmentedSwitch
          label="Quality"
          ariaLabel="Major or minor key"
          segments={MODES.map((option) => ({
            value: option.mode,
            label: option.label,
          }))}
          value={mode}
          onChange={actions.setMode}
        />

        <SegmentedSwitch
          label="Chords"
          wide
          ariaLabel="Triads or seventh chords"
          segments={FAMILY_ORDER.map((option) => ({
            value: option,
            label: FAMILIES[option].label,
          }))}
          value={family}
          onChange={actions.setFamily}
        />

        <SegmentedSwitch
          label="Strings"
          wide
          ariaLabel="String set"
          segments={FAMILIES[family].stringSets.map((set) => ({
            value: set.id,
            label: set.label,
            ariaLabel: set.ariaLabel,
            title: `${set.ariaLabel} (↑↓)`,
          }))}
          value={stringSet}
          onChange={actions.setStringSet}
        />
      </div>

      <div className={fieldClass}>
        <span className={fieldLabelClass}>Progression</span>
        <div
          className={`${segmentGridClass} grid-cols-3`}
          role="group"
          aria-label="Common progressions"
        >
          {PRESETS[mode].map((preset) => {
            const active = preset.degrees.join('-') === progressionId;
            return (
              <button
                type="button"
                key={preset.label}
                onClick={() => actions.setProgression(preset.degrees)}
                className={segmentClass(active)}
                aria-pressed={active}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={fieldClass}>
        <span className={fieldLabelClass}>Build your own: tap chords to add them</span>
        <div
          className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:justify-center"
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
                className={`${smallButtonClass} flex flex-col items-center sm:min-w-14`}
                aria-label={`Add ${chord.name}, ${chord.numeral}`}
              >
                <span className="font-medium">{chord.name}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">{chord.numeral}</span>
              </button>
            );
          })}
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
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
