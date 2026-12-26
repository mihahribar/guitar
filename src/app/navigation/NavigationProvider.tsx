import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { NavigationContext } from './navigationContext';
import { canonicalUrl, pageFromPath, pathForPage, type AppPage } from './pages';

declare global {
  interface Window {
    /** Set in index.html; `count` only exists once GoatCounter's script has loaded */
    goatcounter?: { count?: (vars: { path: string }) => void };
  }
}

/** The link stored with the current history entry, see `openedLink` in the context */
function storedLink(): string | undefined {
  const state = window.history.state as { link?: unknown } | null;
  return typeof state?.link === 'string' ? state.link : undefined;
}

/** What the address bar shows, as visit number `visit` */
const readLocation = (visit: number) => ({
  currentPage: pageFromPath(window.location.pathname),
  openedLink: storedLink(),
  visit,
});

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [{ currentPage, openedLink, visit }, setLocation] = useState(() => {
    // Show the page's own path, e.g. `/` becomes `/caged/`, without adding a history entry
    window.history.replaceState(window.history.state, '', canonicalUrl(window.location));
    return readLocation(0);
  });

  // Browser back and forward move between pages, or between two setups of one page
  useEffect(() => {
    const handlePopState = () => setLocation(({ visit }) => readLocation(visit + 1));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (page: AppPage, search?: string) => {
    if (page === currentPage && search === undefined) return;
    const path = pathForPage(page);
    // The page reads its settings from the query when it mounts
    const link = `${path}${search ?? ''}`;
    window.history.pushState(search === undefined ? null : { link }, '', link);
    // GoatCounter only counts the first load by itself; missing when blocked
    if (page !== currentPage) window.goatcounter?.count?.({ path });
    setLocation((last) => readLocation(last.visit + 1));
  };

  return (
    <NavigationContext.Provider value={{ currentPage, visit, openedLink, navigateTo }}>
      {children}
    </NavigationContext.Provider>
  );
}
