import FretboardDisplay from '@/shared/components/FretboardDisplay';
import InfoDetails, { NoteMark, type LegendRow } from '@/shared/components/InfoDetails';
import PatternChips from '@/shared/components/PatternChips';
import PillSelect from '@/shared/components/PillSelect';
import SegmentedSwitch from '@/shared/components/SegmentedSwitch';
import TogglesPanel from '@/shared/components/TogglesPanel';
import { AllNotesSwitch, WholeNeckSwitch } from '@/shared/components/ViewSwitches';
import { NOTE_NAME_ROW, patternRows } from '@/shared/components/neckLegend';
import {
  fieldClass,
  fieldLabelClass,
  fieldRowClass,
  wideFieldClass,
} from '@/shared/components/voicing/styles';
import { useSelectionKeyboard } from '@/shared/hooks/useSelectionKeyboard';
import { ROOT_OPTIONS } from '@/shared/utils/musicTheory';
import { useScalesLogic } from '../hooks/useScalesLogic';
import { useScalesState, type LabelMode } from '../hooks/useScalesState';
import {
  notesPerString,
  positionLabel,
  relationOf,
  scaleById,
  scaleInSentence,
  spellRoot,
  spellScale,
} from '@/shared/utils/scales';
import FormulaStrip from './FormulaStrip';
import ScaleSelect from './ScaleSelect';

const LABEL_SEGMENTS: { value: LabelMode; label: string }[] = [
  { value: 'degrees', label: 'Degrees' },
  { value: 'notes', label: 'Notes' },
  { value: 'none', label: 'Dots' },
];

/**
 * Scales: any scale in any key, split into CAGED shapes or 2- and
 * 3-notes-per-string positions that stack and walk the neck like 3NPS.
 */
export default function ScalesPage() {
  const { state, actions } = useScalesState();
  const { root, system, ids, labels, wholeNeck, showAllNotes } = state;
  const { scale, allIds, colorOf, fretRange, neck, scrollToFret } = useScalesLogic(state);

  useSelectionKeyboard({
    count: allIds.length,
    onNext: actions.next,
    onPrevious: actions.previous,
    onToggle: (index) => actions.togglePosition(allIds[index]),
    onSolo: (index) => actions.soloPosition(allIds[index]),
    onToggleAll: actions.toggleAllPositions,
    onToggleWholeNeck: actions.toggleWholeNeck,
    onToggleShowAllNotes: actions.toggleShowAllNotes,
    letters: {
      l: actions.cycleLabels,
      s: () => actions.setSystem(system === 'caged' ? 'nps' : 'caged'),
    },
  });

  const rootName = spellRoot(root, scale);
  const scaleName = `${rootName} ${scaleInSentence(scale)}`;
  const base = scaleById(scale.base ?? scale.id) ?? scale;
  const npsLabel = `${notesPerString(base)}NPS`;
  const relation = relationOf(root, scale);
  // A notes-per-string position starts on a note of the base scale on the low E
  const startNotes = spellScale(root, base);

  const label = (id: string) => positionLabel(scale, id, system);
  const nameOf = (id: string) => (system === 'caged' ? `${id} shape` : `Position ${label(id)}`);

  const positionsText = wholeNeck
    ? 'whole neck'
    : system === 'caged'
      ? `CAGED ${ids.length > 1 ? `shapes ${ids.join(', ')}` : `${ids[0]} shape`}`
      : `${npsLabel} position${ids.length > 1 ? 's' : ''} ${ids.map(label).join(', ')}`;

  const legend: LegendRow[] = [
    {
      key: 'root',
      mark: <NoteMark colors={[colorOf(ids[0])]} label="M" ring="key" />,
      name: 'Tonic',
      text: `${rootName}, where the scale starts`,
    },
    ...patternRows(
      system === 'caged' ? 'Shapes' : 'Positions',
      ids.map((id) => ({ name: nameOf(id), color: colorOf(id) }))
    ),
    ...(showAllNotes ? [NOTE_NAME_ROW] : []),
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:p-8">
      <div className="mb-6 flex flex-col gap-4">
        <div className={`${fieldRowClass} grid-flow-row-dense`}>
          <div className={fieldClass}>
            <span className={fieldLabelClass}>Root</span>
            <PillSelect
              value={root}
              options={ROOT_OPTIONS}
              onChange={actions.setRoot}
              ariaLabel="Scale root"
            />
          </div>
          <div className={wideFieldClass}>
            <span className={fieldLabelClass}>Scale</span>
            <ScaleSelect value={scale.id} onChange={actions.setScale} ariaLabel="Scale" />
          </div>
          <SegmentedSwitch
            label="Positions"
            ariaLabel="Position system"
            segments={[
              { value: 'caged', label: 'CAGED' },
              { value: 'nps', label: npsLabel },
            ]}
            value={system}
            onChange={actions.setSystem}
          />
          <SegmentedSwitch
            wide
            label="Labels"
            ariaLabel="Dot labels"
            segments={LABEL_SEGMENTS}
            value={labels}
            onChange={actions.setLabels}
          />
        </div>

        {relation && (
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">{relation}</p>
        )}
      </div>

      <FormulaStrip root={root} scale={scale} />

      <div className="mb-6">
        <PatternChips
          ariaLabel="Position selector"
          chips={allIds.map((id, index) => {
            const start = system === 'nps' ? startNotes[Number(id)] : undefined;
            return {
              id,
              label: label(id),
              sublabel: start,
              color: colorOf(id),
              active: ids.includes(id),
              ariaLabel: start ? `${nameOf(id)}, starts on ${start}` : nameOf(id),
              title: `${start ? `${nameOf(id)}, starts on ${start}` : nameOf(id)} (${index + 1}, ⇧ for this one only)`,
            };
          })}
          onToggle={(index) => actions.togglePosition(allIds[index])}
          onSolo={(index) => actions.soloPosition(allIds[index])}
          all={{
            active: ids.length === allIds.length,
            onToggle: actions.toggleAllPositions,
            noun: 'position',
          }}
          onPrevious={actions.previous}
          onNext={actions.next}
        />
      </div>

      <FretboardDisplay
        joined
        neck={neck}
        showNoteNames={showAllNotes}
        ariaLabel={`Guitar fretboard showing ${scaleName}, ${positionsText}`}
        scrollToFret={scrollToFret}
      />

      <TogglesPanel
        switches={
          <>
            <WholeNeckSwitch
              checked={wholeNeck}
              onToggle={actions.toggleWholeNeck}
              nouns="positions"
            />
            <AllNotesSwitch checked={showAllNotes} onToggle={actions.toggleShowAllNotes} />
          </>
        }
        hint="Tap positions to stack them."
        shortcuts={[
          {
            label: 'Positions',
            shortcuts: [
              { keys: ['click'], action: 'stack a position' },
              { keys: [`1-${allIds.length}`], action: 'toggle a position' },
              { keys: ['⇧ click'], action: 'only that one' },
              { keys: ['0'], action: 'all positions' },
              { keys: ['←', '→'], action: 'walk the neck' },
            ],
          },
          {
            label: 'View',
            shortcuts: [
              { keys: ['S'], action: 'CAGED or NPS' },
              { keys: ['L'], action: 'labels' },
              { keys: ['Space'], action: 'whole neck' },
              { keys: ['N'], action: 'note names' },
            ],
          },
        ]}
        caption={
          <span>
            {ids.length === 1 && !wholeNeck && (
              <span
                className="inline-block w-3 h-3 rounded-full mr-1.5 align-middle"
                style={{ backgroundColor: colorOf(ids[0]) }}
                aria-hidden="true"
              />
            )}
            {scaleName}, {positionsText}
            {!wholeNeck && fretRange && `, frets ${fretRange[0]}-${fretRange[1]}`}
          </span>
        }
      >
        <InfoDetails
          legend={legend}
          notes={[
            system === 'caged'
              ? 'A CAGED position is the scale inside one shape of the tonic chord, one fret either side.'
              : `A position starts on one scale note on the low E and plays ${npsLabel.slice(0, 1)} notes on every string.`,
            ...(scale.base
              ? [
                  `The ${scale.name.toLowerCase()} boxes are the ${base.name.toLowerCase()} boxes with the extra notes added inside them.`,
                ]
              : []),
          ]}
          controls={[
            { name: 'Whole Neck', on: wholeNeck, text: 'Every position, up the neck.' },
            { name: 'All Notes', on: showAllNotes, text: 'Every note name.' },
          ]}
        />
      </TogglesPanel>
    </div>
  );
}
