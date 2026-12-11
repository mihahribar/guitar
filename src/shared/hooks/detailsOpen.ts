import { useEffect, useState } from 'react';

export const DETAILS_STORAGE_KEY = 'guitar-app-details';

/**
 * Whether the details under a toolbar are open. It is the player's choice, kept in
 * localStorage and shared by every page, and stays out of the URL so a link never
 * opens it for someone else.
 */
export function useDetailsOpen(): [boolean, () => void] {
  const [open, setOpen] = useState(() => {
    // Storage throws in private windows and when site data is blocked
    try {
      return localStorage.getItem(DETAILS_STORAGE_KEY) === 'open';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(DETAILS_STORAGE_KEY, open ? 'open' : 'closed');
    } catch (error) {
      console.warn('Could not save whether details are open', error);
    }
  }, [open]);

  return [open, () => setOpen((value) => !value)];
}
