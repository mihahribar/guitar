import type { AppPage } from './pages';

interface NavItem {
  page: AppPage;
  label: string;
  /** Label in the collapsed sidebar, which is only 80px wide */
  shortLabel: string;
  /** Title above the page when it differs from the sidebar label */
  title?: string;
  description: string;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

/** Sidebar entries, grouped; every page in `APP_PAGES` appears exactly once */
export const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Fretboard',
    items: [
      {
        page: 'notes',
        label: 'Notes',
        shortLabel: 'Notes',
        description: 'Every place a note sits on the neck',
      },
      {
        page: 'intervals',
        label: 'Intervals',
        shortLabel: 'Ints',
        description: 'The shape of each interval, and how it shifts across G and B',
      },
    ],
  },
  {
    heading: 'Shapes',
    items: [
      {
        page: 'caged',
        label: 'CAGED',
        shortLabel: 'CAGED',
        description: 'Interactive CAGED system explorer',
      },
      {
        page: 'scales',
        label: 'Scales',
        shortLabel: 'Scales',
        description: 'Any scale in any key, in CAGED or notes-per-string positions',
      },
      {
        page: '3nps',
        label: '3NPS',
        shortLabel: '3NPS',
        description: 'Three notes per string scale system',
      },
      {
        page: 'arpeggios',
        label: 'Arpeggios',
        shortLabel: 'Arps',
        description: 'Triad and seventh arpeggios in the five CAGED positions',
      },
    ],
  },
  {
    heading: 'Voicings',
    items: [
      {
        page: 'triads',
        label: 'Triads',
        shortLabel: 'Triads',
        description: 'Triad inversions on string sets',
      },
      {
        page: 'sevenths',
        label: '7ths',
        shortLabel: '7ths',
        description: 'Seventh chord inversions on string sets',
      },
      {
        page: 'chords',
        label: 'Chords',
        shortLabel: 'Chords',
        description: 'Chord shapes up the neck, and the name of any shape you tap',
      },
    ],
  },
  {
    heading: 'Theory',
    items: [
      {
        page: 'fifths',
        label: 'Fifths',
        shortLabel: 'Fifths',
        title: 'Circle of fifths',
        description: 'Circle of fifths: keys, signatures and their chords',
      },
      {
        page: 'progressions',
        label: 'Progressions',
        shortLabel: 'Progs',
        description: 'Chords in a key, voice-led one to the next',
      },
    ],
  },
  {
    heading: 'Songs',
    items: [
      {
        page: 'songs',
        label: 'Song breakdown',
        shortLabel: 'Songs',
        description: 'A song part by part: its chords, its scales and why they work',
      },
    ],
  },
  {
    heading: 'Practice',
    items: [
      {
        page: 'rhythm',
        label: 'Rhythm',
        shortLabel: 'Rhythm',
        description: 'Practice rhythm patterns',
      },
      {
        page: 'find',
        label: 'Find notes',
        shortLabel: 'Find',
        description: 'Mark the notes asked for on the neck',
      },
      {
        page: 'metronome',
        label: 'Metronome',
        shortLabel: 'Metro',
        description: 'Click track with subdivisions and a timer',
      },
    ],
  },
];

/** The page's group heading and label, for the title above every page */
export function titleForPage(page: AppPage): { group: string; label: string } {
  for (const { heading, items } of NAV_GROUPS) {
    const item = items.find((entry) => entry.page === page);
    if (item) return { group: heading, label: item.title ?? item.label };
  }
  throw new Error(`${page} is missing from NAV_GROUPS`);
}

/** Below this width the sidebar starts collapsed, leaving the fretboard more room */
const WIDE_SCREEN_PX = 1280;

/**
 * Whether the desktop sidebar starts collapsed: the stored choice when there
 * is a valid one, otherwise collapsed on screens narrower than 1280px.
 */
export function initialSidebarCollapsed(stored: string | null, screenWidth: number): boolean {
  if (stored === 'true') return true;
  if (stored === 'false') return false;
  return screenWidth < WIDE_SCREEN_PX;
}
