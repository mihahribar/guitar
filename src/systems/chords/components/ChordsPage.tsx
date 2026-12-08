/**
 * Chords page: tap frets on a chord box and get the chord's name
 */

import ChordBox from '@/shared/components/ChordBox';
import Kbd from '@/shared/components/Kbd';
import SystemHelp from '@/shared/components/SystemHelp';
import { CHORDS_HELP } from '../constants';
import { useChords } from '../hooks/useChords';
import ChordResult from './ChordResult';

const voicingButton =
  'px-3 py-1.5 rounded-lg text-sm border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-blue-500 disabled:opacity-40 disabled:hover:border-gray-200 dark:disabled:hover:border-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

export default function ChordsPage() {
  const {
    shape,
    setShape,
    windowStart,
    setWindowStart,
    recognition,
    active,
    choose,
    previousVoicing,
    nextVoicing,
    goToVoicing,
  } = useChords();
  // A chord is labelled by its active reading; other results label each note from the bass
  const labels = recognition.kind === 'chord' ? active?.labels : recognition.labels;

  return (
    <div className="py-8 px-4">
      <div className="max-w-xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
            Chord Finder
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Tap the frets you play and see what the chord is called.
          </p>
        </header>

        <section className="rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-6">
          <ChordBox
            shape={shape}
            windowStart={windowStart}
            onShapeChange={setShape}
            onWindowChange={setWindowStart}
            labels={labels}
            label="Chord box: strings from low E on the left, frets down from the nut"
          />
          <ChordResult recognition={recognition} active={active} onChoose={choose} />
          {active && (
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                className={voicingButton}
                disabled={!previousVoicing}
                onClick={() => previousVoicing && goToVoicing(previousVoicing)}
                aria-label={`Previous ${active.name} voicing, lower on the neck`}
              >
                ◀ Lower
              </button>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {active.name} up the neck
              </span>
              <button
                type="button"
                className={voicingButton}
                disabled={!nextVoicing}
                onClick={() => nextVoicing && goToVoicing(nextVoicing)}
                aria-label={`Next ${active.name} voicing, higher on the neck`}
              >
                Higher ▶
              </button>
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-gray-500 dark:text-gray-400">
          In the box: <Kbd>←</Kbd> <Kbd>→</Kbd> strings · <Kbd>↑</Kbd> <Kbd>↓</Kbd> frets ·{' '}
          <Kbd>Enter</Kbd> place or mute · <Kbd>X</Kbd> mute · <Kbd>O</Kbd> open
        </p>

        <SystemHelp content={CHORDS_HELP} />
      </div>
    </div>
  );
}
