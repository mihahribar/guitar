import { createContext, useContext } from 'react';
import type { AppPage } from './pages';

interface NavigationContextType {
  currentPage: AppPage;
  /** Grows by one each time a page loads, so the same page with new settings loads afresh */
  visit: number;
  /**
   * The link that opened this history entry through `navigateTo` with a `search`, e.g.
   * `/caged/?key=G`. It stays when the settings change after that and when the browser
   * reloads the entry. Undefined for the page list, a typed address and a new tab.
   */
  openedLink: string | undefined;
  /**
   * Opens `page`; `search`, e.g. `?key=G`, carries settings to it. When `page` is
   * already open, a call with `search` loads it again and a call without does nothing.
   */
  navigateTo: (page: AppPage, search?: string) => void;
}

export const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}
