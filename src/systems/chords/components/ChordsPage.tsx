/**
 * Chords page: pick a chord to see its shapes up the neck, or tap frets on the
 * chord box to get its name. Both directions drive the same box.
 *
 * Two panels: the neck panel holds only the box, and the control panel holds
 * everything that changes it, grouped as Chord, Voicing and Neck. On a phone
 * the control panel stacks under the box.
 */

import { accidentals } from '@/shared/utils/accidentals';
import type { ReactNode } from 'react';
import ChordBox from './ChordBox';
import Kbd from '@/shared/components/Kbd';
import { Chevron } from '@/shared/components/NeckStepper';
import { PageTitle, Panel } from '@/shared/components/PageLayout';
import SystemHelp from '@/shared/components/SystemHelp';
import { useHandedness } from '@/shared/hooks/handedness';
import { MAX_WINDOW_START } from '../utils/chordBox';
import { CHORDS_HELP } from '../constants';
import { useChords } from '../hooks/useChords';
import ChordPicker from './ChordPicker';
import ChordResult from './ChordResult';

const controlButton =
  'inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-white dark:bg-gray-800 ring-1 ring-inset ring-gray-900/15 dark:ring-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 disabled:opacity-40 disabled:hover:bg-white dark:disabled:hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

function ControlGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="space-y-3">
      <h2 className="text-xs font-medium text-gray-500 dark:text-gray-400">{title}</h2>
      {children}
    </section>
  );
}

export default function ChordsPage() {
  const { leftHanded } = useHandedness();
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
    pick,
  } = useChords();
  // A chord is labelled by its active reading; other results label each note from the bass
  const labels = recognition.kind === 'chord' ? active?.labels : recognition.labels;
  const empty = shape.every((fret) => fret === null);

  return (
    <div className="py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <PageTitle title="Chords">
          Pick a chord to see how to play it, or tap the frets you play to see its name.
        </PageTitle>

        <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
          <section
            aria-label="Chord box"
            className="rounded-lg shadow-sm p-6 bg-amber-50 dark:bg-gray-800 flex justify-center"
          >
            <ChordBox
              shape={shape}
              windowStart={windowStart}
              onShapeChange={setShape}
              onWindowChange={setWindowStart}
              labels={labels}
              label={`Chord box: strings from low E on the ${leftHanded ? 'right' : 'left'}, frets down from the nut`}
            />
          </section>

          <Panel label="Chord controls">
            <ControlGroup title="Chord">
              <ChordPicker active={active} onPick={pick} />
              <ChordResult recognition={recognition} active={active} onChoose={choose} />
            </ControlGroup>

            <ControlGroup title="Voicing">
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                <button
                  type="button"
                  className={controlButton}
                  disabled={!previousVoicing}
                  onClick={() => previousVoicing && goToVoicing(previousVoicing)}
                  aria-label={
                    active
                      ? `Previous ${accidentals(active.name)} voicing, lower on the neck`
                      : 'Lower voicing'
                  }
                >
                  <Chevron direction="left" />
                  Lower
                </button>
                <button
                  type="button"
                  className={controlButton}
                  disabled={!nextVoicing}
                  onClick={() => nextVoicing && goToVoicing(nextVoicing)}
                  aria-label={
                    active
                      ? `Next ${accidentals(active.name)} voicing, higher on the neck`
                      : 'Higher voicing'
                  }
                >
                  Higher
                  <Chevron direction="right" />
                </button>
              </div>
            </ControlGroup>

            <ControlGroup title="Neck">
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                <button
                  type="button"
                  className={controlButton}
                  aria-label="Show lower frets"
                  disabled={windowStart <= 1}
                  onClick={() => setWindowStart(windowStart - 1)}
                >
                  <Chevron direction="up" />
                  Toward the nut
                </button>
                <button
                  type="button"
                  className={controlButton}
                  aria-label="Show higher frets"
                  disabled={windowStart >= MAX_WINDOW_START}
                  onClick={() => setWindowStart(windowStart + 1)}
                >
                  <Chevron direction="down" />
                  Up the neck
                </button>
                {/* Mutes every string and keeps the window, so a new shape starts where the player is */}
                <button
                  type="button"
                  className={controlButton}
                  aria-label="Clear the chord box"
                  disabled={empty}
                  onClick={() => setShape(shape.map(() => null))}
                >
                  Clear
                </button>
              </div>
            </ControlGroup>
          </Panel>
        </div>

        <p className="hidden md:block mt-8 text-center text-xs text-gray-500 dark:text-gray-400">
          In the box: <Kbd>←</Kbd> <Kbd>→</Kbd> strings · <Kbd>↑</Kbd> <Kbd>↓</Kbd> frets ·{' '}
          <Kbd>Enter</Kbd> place or mute · <Kbd>X</Kbd> mute · <Kbd>O</Kbd> open
        </p>

        <SystemHelp content={CHORDS_HELP} />
      </div>
    </div>
  );
}
