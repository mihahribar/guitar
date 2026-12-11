import { AllNotesSwitch, WholeNeckSwitch } from '../ViewSwitches';
import SelectionLegend from '../SelectionLegend';
import type { VoicingSystem } from '../../types/voicing';
import TogglesPanel from '../TogglesPanel';

interface VoicingTogglesProps<Q extends string, I extends number, S extends string | number> {
  system: VoicingSystem<Q, I, S>;
  root: number;
  quality: Q;
  stringSets: S[];
  inversions: I[];
  fretRange?: [number, number];
  wholeNeck: boolean;
  showAllNotes: boolean;
  onToggleWholeNeck: () => void;
  onToggleShowAllNotes: () => void;
}

export default function VoicingToggles<
  Q extends string,
  I extends number,
  S extends string | number,
>({
  system,
  root,
  quality,
  stringSets,
  inversions,
  fretRange,
  wholeNeck,
  showAllNotes,
  onToggleWholeNeck,
  onToggleShowAllNotes,
}: VoicingTogglesProps<Q, I, S>) {
  const { inversions: INVERSIONS, nouns } = system;
  const chordName = system.chordName(root, quality);
  const setLabels = system.stringSets
    .filter((set) => stringSets.includes(set.id))
    .map((set) => set.summary);
  const stringsLabel = `${setLabels.length === 1 ? 'strings' : 'string sets'} ${setLabels.join(', ')}`;
  const soloInversion = inversions.length === 1 ? inversions[0] : undefined;
  const otherTones = system.qualities[quality].toneLabels.slice(1);

  return (
    <TogglesPanel
      switches={
        <>
          <WholeNeckSwitch checked={wholeNeck} onToggle={onToggleWholeNeck} nouns="inversions" />
          <AllNotesSwitch checked={showAllNotes} onToggle={onToggleShowAllNotes} />
        </>
      }
      hint="Tap inversions and string sets to stack them."
      shortcuts={[
        {
          label: 'Inversions',
          shortcuts: [
            { keys: [`1-${INVERSIONS.length}`], action: 'toggle an inversion' },
            { keys: ['⇧ click', `⇧1-${INVERSIONS.length}`], action: 'only that one' },
            { keys: ['0'], action: 'all inversions' },
            { keys: ['←', '→'], action: 'walk the neck' },
          ],
        },
        {
          label: 'Strings and view',
          shortcuts: [
            { keys: ['↑', '↓'], action: 'shift strings' },
            { keys: ['Space'], action: 'whole neck' },
            { keys: ['N'], action: 'note names' },
          ],
        },
      ]}
      caption={
        <>
          {soloInversion !== undefined ? (
            <span>
              <span
                className="inline-block w-3 h-3 rounded-full mr-1.5 align-middle"
                style={{ backgroundColor: INVERSIONS[soloInversion].color }}
                aria-hidden="true"
              />
              {chordName}, {INVERSIONS[soloInversion].name.toLowerCase()} on {stringsLabel}
            </span>
          ) : (
            <span>
              {inversions.length === INVERSIONS.length
                ? 'All inversions'
                : `${inversions.length} inversions`}{' '}
              of {chordName} on {stringsLabel}
            </span>
          )}
          {!wholeNeck && fretRange && `, frets ${fretRange[0]}–${fretRange[1]}`}
        </>
      }
    >
      <div className="space-y-1">
        <p>
          Dots show the chord tone: R is the root, then the {otherTones.slice(0, -1).join(', ')} and{' '}
          {otherTones[otherTones.length - 1]}
        </p>
        {system.stringSetNotes(stringSets).map((note) => (
          <p key={note} className="text-xs">
            {note}
          </p>
        ))}
        <p className="text-xs">
          {wholeNeck
            ? `Every ${nouns.shape} of the selected inversions, all the way up the neck`
            : `One ${nouns.shape} per inversion and string set, ←→ walks them along the neck together`}
        </p>
      </div>

      <SelectionLegend
        items={inversions.map((inversion) => ({
          key: inversion,
          color: INVERSIONS[inversion].color,
          label: INVERSIONS[inversion].name,
        }))}
        ariaLabel="Selected inversion colours"
        nouns={`${nouns.shape}s`}
      />
    </TogglesPanel>
  );
}
