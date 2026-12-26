import type { HelpContent } from '@/shared/types/help';
import { ARPEGGIOS_HELP } from '@/systems/arpeggios/constants/help';
import { CAGED_HELP } from '@/systems/caged/constants/help';
import { CHORDS_HELP } from '@/systems/chords/constants/help';
import { FIFTHS_HELP } from '@/systems/fifths/constants/help';
import { METRONOME_HELP } from '@/systems/metronome/constants/help';
import { FIND_NOTES_HELP } from '@/systems/find-notes/constants/help';
import { INTERVALS_HELP } from '@/systems/intervals/constants/help';
import { NOTES_HELP } from '@/systems/notes/constants/help';
import { PROGRESSIONS_HELP } from '@/systems/progressions/constants/help';
import { RHYTHM_HELP } from '@/systems/rhythm-game/constants/help';
import { SEVENTHS_HELP } from '@/systems/sevenths/constants/help';
import { THREE_NPS_HELP } from '@/systems/three-nps/constants/help';
import { SCALES_HELP } from '@/systems/scales/constants/help';
import { SONGS_HELP } from '@/systems/songs/constants/help';
import { TRIADS_HELP } from '@/systems/triads/constants/help';
import type { AppPage } from './pages';

/** The explanation the ⓘ beside each page's title opens */
export const PAGE_HELP: Record<AppPage, HelpContent> = {
  caged: CAGED_HELP,
  '3nps': THREE_NPS_HELP,
  triads: TRIADS_HELP,
  sevenths: SEVENTHS_HELP,
  arpeggios: ARPEGGIOS_HELP,
  chords: CHORDS_HELP,
  fifths: FIFTHS_HELP,
  progressions: PROGRESSIONS_HELP,
  rhythm: RHYTHM_HELP,
  metronome: METRONOME_HELP,
  notes: NOTES_HELP,
  intervals: INTERVALS_HELP,
  scales: SCALES_HELP,
  find: FIND_NOTES_HELP,
  songs: SONGS_HELP,
};
