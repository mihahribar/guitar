/**
 * Chord Result Component
 *
 * The name the finder gives the tapped shape: the primary name large, the
 * other readings as small buttons, or what the notes are when they name no chord.
 */

import { accidentals } from '@/shared/utils/accidentals';
import { CHORD_NOTE_NAMES } from '../constants/noteNames';
import type { Reading, Recognition } from '../utils/recognise';

interface ChordResultProps {
  recognition: Recognition;
  active: Reading | undefined;
  onChoose: (name: string) => void;
}

const NAME_CLASS = 'text-4xl font-medium text-gray-900 dark:text-gray-100';
const NOTE_CLASS = 'text-sm text-gray-600 dark:text-gray-400';

function Heading({ recognition, active }: Omit<ChordResultProps, 'onChoose'>) {
  switch (recognition.kind) {
    case 'empty':
      return <p className={NOTE_CLASS}>Tap frets to name a chord</p>;
    case 'note':
    case 'dyad':
      return <p className={NAME_CLASS}>{accidentals(recognition.name)}</p>;
    case 'chord':
      return <p className={NAME_CLASS}>{active && accidentals(active.name)}</p>;
    case 'none':
      return (
        <>
          <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">No chord name</p>
          <p className={NOTE_CLASS}>
            Notes:{' '}
            {recognition.pitchClasses.map((note) => accidentals(CHORD_NOTE_NAMES[note])).join(' ')}
          </p>
        </>
      );
  }
}

function ChordResult({ recognition, active, onChoose }: ChordResultProps) {
  const readings = recognition.kind === 'chord' ? recognition.readings : [];

  return (
    <div className="space-y-3 text-center">
      <div aria-live="polite" className="min-h-12 space-y-1">
        <Heading recognition={recognition} active={active} />
      </div>
      {readings.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className={NOTE_CLASS}>Read as</span>
          {readings.map((reading) => (
            <button
              key={reading.name}
              type="button"
              aria-pressed={reading === active}
              onClick={() => onChoose(reading.name)}
              className="px-2.5 py-1 rounded-lg text-sm border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-blue-500 aria-pressed:bg-blue-600 aria-pressed:border-blue-600 aria-pressed:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {accidentals(reading.name)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ChordResult;
