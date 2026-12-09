import PatternChips from '../PatternChips';
import Kbd from '../Kbd';
import PillSelect from '../PillSelect';
import type { VoicingSystem } from '../../types/voicing';
import { ROOT_OPTIONS } from '../../utils/musicTheory';
import { segmentClass } from './styles';

interface VoicingNavigationProps<Q extends string, I extends number, S extends string | number> {
  system: VoicingSystem<Q, I, S>;
  root: number;
  quality: Q;
  stringSets: S[];
  inversions: I[];
  onRootChange: (root: number) => void;
  onQualityChange: (quality: Q) => void;
  onToggleStringSet: (set: S) => void;
  onSoloStringSet: (set: S) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleInversion: (inversion: I) => void;
  onSoloInversion: (inversion: I) => void;
  onToggleAllInversions: () => void;
}

export default function VoicingNavigation<
  Q extends string,
  I extends number,
  S extends string | number,
>({
  system,
  root,
  quality,
  stringSets,
  inversions,
  onRootChange,
  onQualityChange,
  onToggleStringSet,
  onSoloStringSet,
  onPrevious,
  onNext,
  onToggleInversion,
  onSoloInversion,
  onToggleAllInversions,
}: VoicingNavigationProps<Q, I, S>) {
  const { inversions: INVERSIONS, qualities, nouns } = system;
  const allSelected = inversions.length === INVERSIONS.length;

  return (
    <div className="bg-white dark:bg-gray-900 mb-6">
      <div className="flex flex-col gap-6">
        {/* Root, quality and string set selection */}
        <div className="flex flex-wrap items-start justify-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-gray-600 dark:text-gray-400">Root</span>
            <PillSelect
              value={root}
              options={ROOT_OPTIONS}
              onChange={onRootChange}
              ariaLabel={`Select ${nouns.chord} root`}
            />
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-gray-600 dark:text-gray-400">Quality</span>
            <div
              className="flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1"
              role="group"
              aria-label={nouns.qualityGroup}
            >
              {system.url.qualities.map((q) => (
                <button
                  type="button"
                  key={q}
                  onClick={() => onQualityChange(q)}
                  className={segmentClass(q === quality, 'quality')}
                  aria-pressed={q === quality}
                  aria-label={qualities[q].name}
                  title={qualities[q].name}
                >
                  {qualities[q].short}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-gray-600 dark:text-gray-400">Strings</span>
            <div
              className="flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1"
              role="group"
              aria-label="String set selector"
            >
              {system.stringSets.map((set) => {
                const isActive = stringSets.includes(set.id);
                return (
                  <button
                    type="button"
                    key={set.id}
                    onClick={(event) =>
                      event.shiftKey ? onSoloStringSet(set.id) : onToggleStringSet(set.id)
                    }
                    className={segmentClass(isActive, 'strings')}
                    aria-pressed={isActive}
                    aria-label={set.ariaLabel}
                    title={`${set.title} (⇧ for this set only)`}
                  >
                    {set.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Inversion selection: any number can be shown at once */}
        <PatternChips
          ariaLabel="Inversion selector"
          chips={INVERSIONS.map((info, index) => ({
            id: info.name,
            label: info.short,
            color: info.color,
            active: inversions.includes(index as I),
            ariaLabel: info.name,
            title: `${info.name} (${index + 1}, ⇧ for this inversion only)`,
          }))}
          onToggle={(index) => onToggleInversion(index as I)}
          onSolo={(index) => onSoloInversion(index as I)}
          all={{ active: allSelected, onToggle: onToggleAllInversions, noun: 'inversion' }}
          onPrevious={onPrevious}
          onNext={onNext}
        >
          <span>Tap inversions and string sets to stack them •</span>
          <Kbd>1-{INVERSIONS.length}</Kbd>
          <span>to toggle,</span>
          <Kbd>⇧1-{INVERSIONS.length}</Kbd>
          <span>for one •</span>
          <span>walk the neck with</span>
          <Kbd>←→</Kbd>
          <span>• shift strings with</span>
          <Kbd>↑↓</Kbd>
        </PatternChips>
      </div>
    </div>
  );
}
