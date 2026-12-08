/**
 * The seven chords of the selected key, each linking to the pages that show it
 */

import { chordName, diatonicChords, type MusicalKey } from '@/shared/utils/keys';
import { chordLinks } from '../utils/links';

export default function ChordList({ musicalKey }: { musicalKey: MusicalKey }) {
  return (
    <ol className="divide-y divide-gray-200 dark:divide-gray-700" aria-label="Chords in this key">
      {diatonicChords(musicalKey).map((chord) => {
        const name = chordName(chord);
        return (
          <li key={chord.numeral} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
            <span className="w-10 font-serif text-sm text-gray-500 dark:text-gray-400">
              {chord.numeral}
            </span>
            <span className="w-12 font-semibold text-gray-900 dark:text-gray-100">{name}</span>
            <span className="flex flex-wrap gap-1.5">
              {chordLinks(chord, musicalKey).map((link) => (
                <a
                  key={link.page}
                  href={link.href}
                  title={`${link.label} on the ${link.pageName} page`}
                  aria-label={`${link.label} on the ${link.pageName} page`}
                  className="px-2 py-0.5 rounded-md text-xs bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <span className="text-gray-400 dark:text-gray-500">{link.pageName}</span>{' '}
                  {link.label}
                </a>
              ))}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
