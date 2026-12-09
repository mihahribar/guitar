/**
 * The metronome's clicks, booked on the audio clock by the shared
 * `useClickScheduler`. Settings are read as each beat is booked, so a tempo,
 * bar or subdivision change takes effect on the next beat without a restart.
 */

import type { RhythmPattern } from '@/shared/types/rhythm';
import { useClickScheduler, type ScheduledBeat } from '@/shared/hooks/useClickScheduler';
import { CLICK_SOUNDS } from '../constants';
import { clicksForBeat } from '../utils/metronome';

const CLICK_LENGTH_S = 0.04;

interface PlaybackSettings {
  bpm: number;
  beatsPerBar: number;
  accentFirst: boolean;
  subdivision: RhythmPattern;
}

export function useMetronomeAudio({
  bpm,
  beatsPerBar,
  accentFirst,
  subdivision,
}: PlaybackSettings) {
  return useClickScheduler((previous): ScheduledBeat => {
    const beat = previous === null ? 0 : (previous + 1) % beatsPerBar;
    return {
      beat,
      length: 60 / bpm,
      clicks: clicksForBeat(beat, accentFirst, subdivision).map(({ offset, kind }) => ({
        offset,
        sound: { ...CLICK_SOUNDS[kind], length: CLICK_LENGTH_S },
      })),
    };
  });
}
