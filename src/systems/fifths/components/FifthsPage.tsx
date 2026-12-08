/**
 * Circle of fifths page: pick a key to see its signature, its relative key and
 * its seven chords, each linking to the fretboard pages
 */

import { useCallback } from 'react';
import Kbd from '@/shared/components/Kbd';
import SystemHelp from '@/shared/components/SystemHelp';
import { keyName, relativeKey, stepKey } from '@/shared/utils/keys';
import { FIFTHS_HELP } from '../constants/help';
import { useFifthsKeyboard } from '../hooks/useFifthsKeyboard';
import { useFifthsState } from '../hooks/useFifthsState';
import ChordList from './ChordList';
import CircleWheel from './CircleWheel';
import KeySignatureStaff from './KeySignatureStaff';

export default function FifthsPage() {
  const { musicalKey, setMusicalKey } = useFifthsState();
  const relative = relativeKey(musicalKey);
  const name = keyName(musicalKey);

  useFifthsKeyboard({
    onStep: useCallback(
      (direction: 1 | -1) => setMusicalKey((key) => stepKey(key, direction)),
      [setMusicalKey]
    ),
    onRelative: useCallback(() => setMusicalKey(relativeKey), [setMusicalKey]),
  });

  return (
    <div className="py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <header className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
            Circle of fifths
          </h1>
        </header>

        <div className="grid gap-8 md:grid-cols-2 md:items-start">
          <div>
            <CircleWheel selected={musicalKey} onSelect={setMusicalKey} />
            <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
              <Kbd>←</Kbd> <Kbd>→</Kbd> one fifth · <Kbd>↑</Kbd> <Kbd>↓</Kbd> relative key
            </p>
          </div>

          <section
            aria-label="Selected key"
            className="rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                aria-live="polite"
                className="text-xl font-semibold text-gray-900 dark:text-gray-100"
              >
                {name}
              </h2>
              <button
                onClick={() => setMusicalKey(relative)}
                className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline focus:outline-none focus:underline cursor-pointer"
              >
                Relative {relative.mode}: {keyName(relative)} <span aria-hidden="true">→</span>
              </button>
            </div>

            <KeySignatureStaff musicalKey={musicalKey} />

            <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
              <p>
                The highlighted cells on the circle are the chords of {name}. The diminished chord
                has no cell, so it appears only in the list.
              </p>
              <p>
                The same cells, apart from {name} itself, are its closely related keys: their
                signatures differ from it by at most one sharp or flat.
              </p>
            </div>

            <ChordList musicalKey={musicalKey} />
          </section>
        </div>

        <SystemHelp content={FIFTHS_HELP} />
      </div>
    </div>
  );
}
