import { accidentals } from '@/shared/utils/accidentals';
import type { KeyMode } from '@/shared/utils/keys';
import { fieldClass, fieldLabelClass, fieldRowClass } from '@/shared/components/voicing/styles';
import PillSelect from '@/shared/components/PillSelect';
import SegmentedSwitch from '@/shared/components/SegmentedSwitch';
import { FAMILIES, FAMILY_ORDER } from '../system';
import type { ProgressionActions } from '../hooks/useProgressionState';
import { KEY_NAMES } from '@/shared/utils/keys';
import type { ProgressionState } from '../utils/progressionState';

/** Every key of each mode, spelled as its key signature spells it (Bb, not A#) */
const KEY_OPTIONS = {
  major: KEY_NAMES.major.map((name, value) => ({ value, label: accidentals(name) })),
  minor: KEY_NAMES.minor.map((name, value) => ({ value, label: accidentals(name) })),
};

const MODES: readonly { mode: KeyMode; label: string }[] = [
  { mode: 'major', label: 'Major' },
  { mode: 'minor', label: 'Minor' },
];

/**
 * Key, its quality, triads, 7ths or full chords and the string set, in one row
 * of captioned fields. Full chords have no string set to pick, so the switch hides.
 */
export default function ProgressionControls({
  state,
  actions,
}: {
  state: ProgressionState;
  actions: ProgressionActions;
}) {
  const { key, mode, family, stringSet } = state;
  return (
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
        ariaLabel="Triads, seventh chords or full chords"
        segments={FAMILY_ORDER.map((option) => ({
          value: option,
          label: FAMILIES[option].label,
        }))}
        value={family}
        onChange={actions.setFamily}
      />

      {FAMILIES[family].stringSets.length > 1 && (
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
      )}
    </div>
  );
}
