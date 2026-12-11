import { memo } from 'react';
import ToolbarToggle from '@/shared/components/ToolbarToggle';
import { AllNotesSwitch, WholeNeckSwitch } from '@/shared/components/ViewSwitches';
import SelectionLegend from '@/shared/components/SelectionLegend';
import type { StringIndex } from '@/shared/types/core';
import { NOTE_NAMES, STRING_NAMES } from '@/shared/utils/musicTheory';
import { G_B_LOW_STRING, MODES, STRING_PAIRS } from '../constants';
import { modeRoot } from '../utils/threeNps';
import type { ModeDegree } from '../types';
import TogglesPanel from '@/shared/components/TogglesPanel';

interface ThreeNpsTogglesProps {
  root: number;
  lowString: StringIndex;
  degrees: ModeDegree[];
  fretRange?: [number, number];
  wholeNeck: boolean;
  allStrings: boolean;
  showAllNotes: boolean;
  onToggleWholeNeck: () => void;
  onToggleAllStrings: () => void;
  onToggleShowAllNotes: () => void;
}

function ThreeNpsToggles({
  root,
  lowString,
  degrees,
  fretRange,
  wholeNeck,
  allStrings,
  showAllNotes,
  onToggleWholeNeck,
  onToggleAllStrings,
  onToggleShowAllNotes,
}: ThreeNpsTogglesProps) {
  const rootName = NOTE_NAMES[root];
  const pair = STRING_PAIRS.find((p) => p.low === lowString) ?? STRING_PAIRS[0];
  const stringsLabel = allStrings
    ? 'all strings'
    : `strings ${pair.label} (${STRING_NAMES[pair.low]}–${STRING_NAMES[pair.high]})`;
  const crossesGB = allStrings || lowString === G_B_LOW_STRING;
  const modeRootName = (degree: ModeDegree) => NOTE_NAMES[modeRoot(root, degree)];

  const soloDegree = degrees.length === 1 ? degrees[0] : undefined;
  const allSelected = degrees.length === MODES.length;
  const shapeNoun = allStrings ? 'position' : 'domino';

  return (
    <TogglesPanel
      switches={
        <>
          <WholeNeckSwitch checked={wholeNeck} onToggle={onToggleWholeNeck} nouns="modes" />
          <ToolbarToggle
            label="All Strings"
            checked={allStrings}
            onToggle={onToggleAllStrings}
            color="ink"
            ariaLabel={allStrings ? 'Show two strings' : 'Show all strings'}
          />
          <AllNotesSwitch checked={showAllNotes} onToggle={onToggleShowAllNotes} />
        </>
      }
      hint="Tap modes to stack them."
      shortcuts={[
        {
          label: 'Modes',
          shortcuts: [
            { keys: ['1-7'], action: 'toggle a mode' },
            { keys: ['⇧ click', '⇧1-7'], action: 'only that one' },
            { keys: ['0'], action: 'all modes' },
            { keys: ['←', '→'], action: 'walk the neck' },
          ],
        },
        {
          label: 'Strings and view',
          shortcuts: [
            ...(allStrings ? [] : [{ keys: ['↑', '↓'], action: 'change strings' }]),
            { keys: ['A'], action: 'all strings' },
            { keys: ['Space'], action: 'whole neck' },
            { keys: ['N'], action: 'note names' },
          ],
        },
      ]}
      caption={
        <>
          {soloDegree !== undefined ? (
            <span>
              <span
                className="inline-block w-3 h-3 rounded-full mr-1.5 align-middle"
                style={{ backgroundColor: MODES[soloDegree].color }}
                aria-hidden="true"
              />
              {modeRootName(soloDegree)} {MODES[soloDegree].name}, {stringsLabel}
            </span>
          ) : (
            <span>
              {allSelected ? 'All modes' : `${degrees.length} modes`} of {rootName} major,{' '}
              {stringsLabel}
            </span>
          )}
          {!wholeNeck && fretRange && `, frets ${fretRange[0]}–${fretRange[1]}`}
        </>
      }
    >
      <div className="space-y-1">
        <p>
          {allStrings
            ? 'Full 3-notes-per-string position, named after the mode it starts on the low E string'
            : 'Domino: 6 consecutive scale notes, 3 per string'}
        </p>
        {crossesGB && (
          <p className="text-xs">
            G–B strings are a major third apart: the upper string shifts up one fret
          </p>
        )}
        <p className="text-xs">
          {wholeNeck
            ? `Every ${shapeNoun} of the selected modes, all the way up the neck`
            : `One ${shapeNoun} per selected mode. ←→ walks them along the neck together`}
        </p>
        <p className="text-xs">
          {soloDegree !== undefined
            ? `M marks the ${modeRootName(soloDegree)} tonic`
            : `R marks the ${rootName} root`}
        </p>
      </div>

      <SelectionLegend
        items={degrees.map((degree) => ({
          key: degree,
          color: MODES[degree].color,
          label: `${modeRootName(degree)} ${MODES[degree].name}`,
        }))}
        ariaLabel="Selected mode colours"
        nouns="patterns"
      />
    </TogglesPanel>
  );
}

export default memo(ThreeNpsToggles);
