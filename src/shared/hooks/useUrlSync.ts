import { useEffect } from 'react';

/**
 * Wait after the last change before writing the URL. Browsers refuse more than
 * about 100 `replaceState` calls in 10 seconds and throw, and dragging a
 * slider changes a setting dozens of times a second.
 */
export const URL_WRITE_DELAY_MS = 300;

/**
 * Keep the query string in step with a page's settings, so the address bar is
 * always a link to the current setup. Uses `replaceState`, so changing a
 * setting doesn't add a history entry. Writes once the settings have stopped
 * changing for `URL_WRITE_DELAY_MS`.
 */
export function useUrlSync(params: URLSearchParams): void {
  const query = params.toString();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const search = query ? `?${query}` : '';
      const { pathname, hash } = window.location;
      if (window.location.search === search) return;
      try {
        window.history.replaceState(window.history.state, '', `${pathname}${search}${hash}`);
      } catch (error) {
        // A stale address bar is better than a crashed page; the next change tries again
        console.warn('Could not update the URL:', error);
      }
    }, URL_WRITE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [query]);
}
