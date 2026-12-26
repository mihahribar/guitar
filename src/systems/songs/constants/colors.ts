import { ROOT_COLOR } from '@/shared/components/voicing/styles';

/** Dot fills on a song's neck: the root, the other chord tones, scale notes and notes outside it */
export const MUSIC_COLORS = {
  root: ROOT_COLOR,
  chord: '#2563EB',
  scale: '#64748B',
  /** The amber of an outside note in the tab, dark enough for white text */
  outside: '#B45309',
} as const;
