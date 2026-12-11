import { AllNotesSwitch, WholeNeckSwitch } from '../ViewSwitches';
import InfoDetails, { NoteMark, type LegendRow } from '../InfoDetails';
import { NOTE_NAME_ROW, patternRows } from '../neckLegend';
import { NOTE_NAMES } from '../../utils/musicTheory';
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
  const chord = system.qualities[quality];
  const firstColor = INVERSIONS[inversions[0]].color;

  const legend: LegendRow[] = [
    ...chord.intervals.map((interval, i) => ({
      key: `tone-${i}`,
      mark: (
        <NoteMark
          colors={[firstColor]}
          label={chord.toneLabels[i]}
          ring={i === 0 ? ('key' as const) : undefined}
        />
      ),
      name: i === 0 ? 'Root' : `The ${chord.toneLabels[i]}`,
      text: NOTE_NAMES[(root + interval) % 12],
    })),
    ...patternRows(
      'Inversions',
      inversions.map((inversion) => ({
        name: INVERSIONS[inversion].name,
        color: INVERSIONS[inversion].color,
      }))
    ),
    ...(showAllNotes ? [NOTE_NAME_ROW] : []),
  ];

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
            { keys: ['click'], action: 'stack an inversion or string set' },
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
      <InfoDetails
        legend={legend}
        notes={system.stringSetNotes(stringSets)}
        controls={[
          {
            name: 'Whole Neck',
            on: wholeNeck,
            text: `Every ${nouns.shape} of the selected inversions, up the neck.`,
          },
          { name: 'All Notes', on: showAllNotes, text: 'Every note name.' },
        ]}
      />
    </TogglesPanel>
  );
}
