import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { HandednessContext } from '@/shared/hooks/handedness';

const HANDEDNESS_STORAGE_KEY = 'guitar-app-handedness';

/**
 * Holds the player's handedness in localStorage. It stays out of the URL on purpose,
 * so a teacher's link never flips a left-handed student's neck.
 */
export function HandednessProvider({ children }: { children: ReactNode }) {
  const [leftHanded, setLeftHanded] = useState(() => {
    // Storage throws in private windows and when site data is blocked
    try {
      return localStorage.getItem(HANDEDNESS_STORAGE_KEY) === 'left';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HANDEDNESS_STORAGE_KEY, leftHanded ? 'left' : 'right');
    } catch (error) {
      console.warn('Could not save the handedness', error);
    }
  }, [leftHanded]);

  const toggleHandedness = () => setLeftHanded((left) => !left);

  return (
    <HandednessContext.Provider value={{ leftHanded, toggleHandedness }}>
      {children}
    </HandednessContext.Provider>
  );
}
