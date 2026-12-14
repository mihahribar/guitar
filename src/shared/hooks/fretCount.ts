import { createContext, useContext } from 'react';
import { FRET_COUNTS, FRETBOARD_CONSTANTS, type FretCount } from '../constants/fretboard';

interface FretCountContextType {
  /** Frets on the player's neck, and so its highest fret */
  fretCount: FretCount;
  setFretCount: (fretCount: FretCount) => void;
}

/** 21 frets until a provider says otherwise, so components render alone in tests */
export const FretCountContext = createContext<FretCountContextType>({
  fretCount: FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT,
  setFretCount: () => {},
});

/** How many frets the player's guitar has */
export function useFretCount() {
  return useContext(FretCountContext);
}

/** A stored fret count, or the default when it is missing or not one the menu offers */
export function parseFretCount(stored: string | null): FretCount {
  return (
    FRET_COUNTS.find((count) => String(count) === stored) ?? FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
  );
}
