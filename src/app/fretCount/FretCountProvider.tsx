import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { FRETBOARD_CONSTANTS, type FretCount } from '@/shared/constants/fretboard';
import { FretCountContext, parseFretCount } from '@/shared/hooks/fretCount';

const FRET_COUNT_STORAGE_KEY = 'guitar-app-fret-count';

/**
 * Holds the player's fret count in localStorage. It stays out of the URL, like
 * handedness, so a link draws the same patterns on every 21-fret neck and a
 * teacher's link never changes a student's neck.
 */
export function FretCountProvider({ children }: { children: ReactNode }) {
  const [fretCount, setFretCount] = useState<FretCount>(() => {
    // Storage throws in private windows and when site data is blocked
    try {
      return parseFretCount(localStorage.getItem(FRET_COUNT_STORAGE_KEY));
    } catch {
      return FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FRET_COUNT_STORAGE_KEY, String(fretCount));
    } catch (error) {
      console.warn('Could not save the fret count', error);
    }
  }, [fretCount]);

  return (
    <FretCountContext.Provider value={{ fretCount, setFretCount }}>
      {children}
    </FretCountContext.Provider>
  );
}
