import { createContext, useContext } from 'react';

interface HandednessContextType {
  /** Mirror the neck and the chord box, nut on the right */
  leftHanded: boolean;
  toggleHandedness: () => void;
}

/** Right-handed until a provider says otherwise, so components render alone in tests */
export const HandednessContext = createContext<HandednessContextType>({
  leftHanded: false,
  toggleHandedness: () => {},
});

/** Whether the player has asked for a left-handed (mirrored) fretboard */
export function useHandedness() {
  return useContext(HandednessContext);
}
