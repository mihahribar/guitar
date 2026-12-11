/**
 * The seven chords of the selected key as a row of buttons, with the picked
 * chord's notes and links to the pages that show it
 */

import { useState } from 'react';
import {
  chordName,
  diatonicChords,
  keyName,
  spellNote,
  type MusicalKey,
} from '@/shared/utils/keys';
import { degreeName, triadNotes } from '../utils/degrees';
import { chordLinks } from '../utils/links';

export default function ChordFocus({ musicalKey }: { musicalKey: MusicalKey }) {
  // A step from the tonic, so ii stays picked when the key changes
  const [step, setStep] = useState(0);
  const chords = diatonicChords(musicalKey);
  const chord = chords[step];
  const name = chordName(chord);

  return (
    <div className="space-y-4">
      <div
        role="group"
        aria-label="Chords in this key"
        className="grid grid-cols-7 rounded-lg bg-gray-200/60 p-1 dark:bg-gray-900/60"
      >
        {chords.map((c, i) => (
          <button
            key={c.numeral}
            type="button"
            aria-pressed={i === step}
            aria-label={`${c.numeral}, ${chordName(c)}`}
            onClick={() => setStep(i)}
            className={`rounded-md py-1.5 text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              i === step
                ? 'bg-white shadow-sm dark:bg-gray-700'
                : 'hover:bg-white/50 dark:hover:bg-gray-800'
            }`}
          >
            <span className="block font-serif text-xs text-gray-500 dark:text-gray-400">
              {c.numeral}
            </span>
            <span className="block text-sm font-semibold text-gray-900 dark:text-gray-100">
              {chordName(c)}
            </span>
          </button>
        ))}
      </div>

      <section
        aria-label={`${name}, ${chord.numeral}`}
        className="rounded-lg bg-white p-4 ring-1 ring-gray-900/5 dark:bg-gray-900 dark:ring-white/5"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-3xl font-semibold text-gray-900 dark:text-gray-100">{name}</h3>
          <span className="font-serif text-lg text-gray-500 dark:text-gray-400">
            {chord.numeral}
          </span>
        </div>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
          {degreeName(step, musicalKey.mode)} of {keyName(musicalKey)}, a {chord.quality} triad:{' '}
          {triadNotes(chords, step).map(spellNote).join(' ')}
        </p>
        {chord.quality === 'diminished' && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            A diminished chord has no cell on the circle.
          </p>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          {chordLinks(chord, musicalKey).map((link) => (
            <a
              key={link.page}
              href={link.href}
              aria-label={`${link.label} on the ${link.pageName} page`}
              className="flex flex-col rounded-lg border border-gray-200 px-3 py-2 hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700"
            >
              <span className="text-xs text-gray-500 dark:text-gray-400">{link.pageName}</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {link.label} <span aria-hidden="true">→</span>
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
