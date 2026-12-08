/**
 * Links from a chord in the selected key to the pages that can show it
 *
 * Systems never import each other, so the target pages' params are written
 * out here. They are those pages' public link format (see CLAUDE.md, Shareable
 * URLs), which already has to keep working, so the literals stay valid.
 */

import { pathForPage, type AppPage } from '@/app/navigation/pages';
import {
  chordName,
  noteParam,
  spellNote,
  type DiatonicChord,
  type MusicalKey,
} from '@/shared/utils/keys';

interface ChordLink {
  page: AppPage;
  /** Short link text, e.g. `Am7` or `Dorian` */
  label: string;
  /** Page name for the accessible description, e.g. `7ths` */
  pageName: string;
  href: string;
}

/** The seventh chord on each degree of a major scale, as `/sevenths/?q=` values */
const SEVENTHS = ['maj7', 'min7', 'min7', 'maj7', 'dom7', 'min7', 'min7b5'] as const;
const SEVENTH_SUFFIX = { maj7: 'maj7', dom7: '7', min7: 'm7', min7b5: 'm7♭5' } as const;
/** `/3nps/?modes=` values, by degree of the major scale */
const MODES = [
  'ionian',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'aeolian',
  'locrian',
] as const;

function href(page: AppPage, params: Record<string, string>): string {
  return `${pathForPage(page)}?${new URLSearchParams(params)}`;
}

/** CAGED (major and minor only), Triads, 7ths and 3NPS, in nav order */
export function chordLinks(chord: DiatonicChord, key: MusicalKey): ChordLink[] {
  const root = noteParam(chord.root);
  const triad = chordName(chord);
  const seventh = SEVENTHS[chord.parentDegree];
  const mode = MODES[chord.parentDegree];
  const links: ChordLink[] = [];

  if (chord.quality !== 'diminished') {
    links.push({
      page: 'caged',
      label: triad,
      pageName: 'CAGED',
      href: href('caged', { key: root, q: chord.quality }),
    });
  }
  links.push(
    {
      page: 'triads',
      label: triad,
      pageName: 'Triads',
      href: href('triads', { key: root, q: chord.quality }),
    },
    {
      page: 'sevenths',
      label: spellNote(chord.root) + SEVENTH_SUFFIX[seventh],
      pageName: '7ths',
      href: href('sevenths', { key: root, q: seventh }),
    },
    {
      page: '3nps',
      label: mode[0].toUpperCase() + mode.slice(1),
      pageName: '3NPS',
      // 3NPS is keyed by the parent major scale; the mode picks the chord's degree
      href: href('3nps', { key: noteParam(key.fifths), modes: mode }),
    }
  );
  return links;
}
