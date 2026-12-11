/**
 * Chords page: pick a chord to see how to play it, or tap frets on the chord
 * box to get its name. Both directions drive the same box.
 *
 * One column like the neck pages: the picker on top, the chord's name over
 * the box, and every button that changes the box in a toolbar joined to it.
 * The page's instructions and the box's keys open from the toolbar's info
 * button, as the neck pages' details do.
 */

import { accidentals } from '@/shared/utils/accidentals';
import ChordBox from './ChordBox';
import Kbd from '@/shared/components/Kbd';
import { Chevron } from '@/shared/components/NeckStepper';
import SystemHelp from '@/shared/components/SystemHelp';
import Toolbar from '@/shared/components/Toolbar';
import {
  neckCardClass,
  toolbarButtonClass,
  toolbarStateClass,
} from '@/shared/components/voicing/styles';
import { useHandedness } from '@/shared/hooks/handedness';
import { MAX_WINDOW_START } from '../utils/chordBox';
import { CHORDS_HELP } from '../constants';
import { useChords } from '../hooks/useChords';
import ChordPicker from './ChordPicker';
import ChordResult from './ChordResult';

const INSTRUCTIONS =
  'Pick a chord to see how to play it, or tap the frets you play to see its name.';

const toolButton = `${toolbarButtonClass} ${toolbarStateClass(false)} disabled:opacity-40 disabled:pointer-events-none`;

const SHORTCUTS = [
  { keys: ['←', '→'], action: 'strings' },
  { keys: ['↑', '↓'], action: 'frets' },
  { keys: ['Enter'], action: 'place or mute' },
  { keys: ['X'], action: 'mute' },
  { keys: ['O'], action: 'open' },
];

/** The box's keyboard keys, as a list; desktop only, since a phone has no keys */
function Shortcuts() {
  return (
    <ul
      className="hidden md:flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-3 text-xs text-gray-500 dark:text-gray-400"
      aria-label="Keyboard shortcuts in the chord box"
    >
      {SHORTCUTS.map(({ keys, action }) => (
        <li key={action} className="flex items-center gap-1">
          {keys.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
          <span className="ml-0.5">{action}</span>
        </li>
      ))}
    </ul>
  );
}

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px bg-gray-900/10 dark:bg-white/10" />;
}

export default function ChordsPage() {
  const { leftHanded } = useHandedness();
  const c = useChords();

  // A chord is labelled by its active reading; other results label each note from the bass
  const labels = c.recognition.kind === 'chord' ? c.active?.labels : c.recognition.labels;
  const name = c.active && accidentals(c.active.name);
  const empty = c.shape.every((fret) => fret === null);
  const voicingCount =
    c.voicingCount === 0
      ? 'No voicings'
      : c.voicingNumber
        ? `${c.voicingNumber} of ${c.voicingCount}`
        : `${c.voicingCount} voicings`;

  return (
    <div className="py-8 px-4">
      <h1 className="sr-only">Chords</h1>
      <div className="max-w-sm mx-auto space-y-6">
        <div className="flex justify-center">
          <ChordPicker active={c.active} onPick={c.pick} />
        </div>

        <ChordResult recognition={c.recognition} active={c.active} onChoose={c.choose} />

        <div>
          <section
            aria-label="Chord box"
            className={`${neckCardClass} rounded-t-lg p-6 pb-2 [clip-path:inset(-8px_-8px_0_-8px)]`}
          >
            <div className="flex justify-center">
              <ChordBox
                shape={c.shape}
                windowStart={c.windowStart}
                onShapeChange={c.setShape}
                onWindowChange={c.setWindowStart}
                labels={labels}
                label={`Chord box: strings from low E on the ${leftHanded ? 'right' : 'left'}, frets down from the nut`}
              />
            </div>
          </section>
          <Toolbar
            label="Chord box controls"
            joined
            details={
              <>
                <p>{INSTRUCTIONS}</p>
                <Shortcuts />
              </>
            }
          >
            <button
              type="button"
              className={toolButton}
              disabled={!c.previousVoicing}
              onClick={() => c.previousVoicing && c.goToVoicing(c.previousVoicing)}
              aria-label={name ? `Previous ${name} voicing, lower on the neck` : 'Lower voicing'}
              title="Lower voicing"
            >
              <Chevron direction="left" />
            </button>
            <span className="min-w-16 text-center text-xs tabular-nums text-gray-600 dark:text-gray-400">
              {voicingCount}
            </span>
            <button
              type="button"
              className={toolButton}
              disabled={!c.nextVoicing}
              onClick={() => c.nextVoicing && c.goToVoicing(c.nextVoicing)}
              aria-label={name ? `Next ${name} voicing, higher on the neck` : 'Higher voicing'}
              title="Higher voicing"
            >
              <Chevron direction="right" />
            </button>
            <Divider />
            <button
              type="button"
              className={toolButton}
              disabled={c.windowStart <= 1}
              onClick={() => c.setWindowStart(c.windowStart - 1)}
              aria-label="Show lower frets"
              title="Toward the nut"
            >
              <Chevron direction="up" />
            </button>
            <button
              type="button"
              className={toolButton}
              disabled={c.windowStart >= MAX_WINDOW_START}
              onClick={() => c.setWindowStart(c.windowStart + 1)}
              aria-label="Show higher frets"
              title="Up the neck"
            >
              <Chevron direction="down" />
            </button>
            {/* Mutes every string and keeps the window, so a new shape starts where the player is */}
            <button
              type="button"
              className={toolButton}
              disabled={empty}
              onClick={() => c.setShape(c.shape.map(() => null))}
              aria-label="Clear the chord box"
            >
              Clear
            </button>
          </Toolbar>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <SystemHelp content={CHORDS_HELP} />
      </div>
    </div>
  );
}
