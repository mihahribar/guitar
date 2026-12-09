import { useEffect, useRef, useState } from 'react';
import ShareButton from '@/shared/components/ShareButton';
import ThemeToggle from '../theme/ThemeToggle';
import HandednessToggle from '../handedness/HandednessToggle';
import { SettingsHelp, SettingsHelpButton } from './SettingsHelp';
import { useNavigation } from './navigationContext';
import { initialSidebarCollapsed, labelForPage, NAV_GROUPS } from './navItems';
import type { AppPage } from './pages';

const SIDEBAR_STORAGE_KEY = 'guitar-app-sidebar-collapsed';
/** Tailwind's `md` breakpoint: the sidebar shows from here, the top bar and drawer below it */
const DESKTOP_QUERY = '(min-width: 768px)';

function MenuIcon({ path, className = 'w-5 h-5' }: { path: string; className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
    </svg>
  );
}

const ICON_MENU = 'M4 6h16M4 12h16M4 18h16';
const ICON_CLOSE = 'M6 18L18 6M6 6l12 12';
const ICON_COLLAPSE = 'M15 19l-7-7 7-7';
const ICON_EXPAND = 'M9 5l7 7-7 7';

const iconButtonClass =
  'p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-400';

/** The grouped page list, shared by the sidebar and the mobile drawer */
function PageList({
  compact,
  currentPage,
  onSelect,
}: {
  compact: boolean;
  currentPage: AppPage;
  onSelect: (page: AppPage) => void;
}) {
  return (
    <ul className="flex flex-col gap-1">
      {NAV_GROUPS.map(({ heading, items }, groupIndex) => (
        <li key={heading}>
          {compact ? (
            groupIndex > 0 && (
              <hr className="mx-3 my-2 border-gray-200 dark:border-gray-700" aria-hidden="true" />
            )
          ) : (
            <h2 className="px-3 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              {heading}
            </h2>
          )}
          <ul className="flex flex-col gap-1">
            {items.map(({ page, label, shortLabel, description }) => {
              const isCurrent = currentPage === page;
              return (
                <li key={page}>
                  <button
                    type="button"
                    onClick={() => onSelect(page)}
                    className={`
                      w-full rounded-lg font-medium transition-colors duration-200 cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-900
                      ${compact ? 'px-1 py-2 text-xs text-center' : 'px-3 py-2 text-sm text-left'}
                      ${
                        isCurrent
                          ? 'bg-blue-600 text-white shadow-sm focus:ring-blue-500'
                          : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 focus:ring-gray-400'
                      }
                    `}
                    aria-label={`Navigate to ${label}: ${description}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    title={compact ? label : undefined}
                  >
                    {compact ? shortLabel : label}
                  </button>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/**
 * Main navigation. From `md` up it is a sidebar that collapses to short text
 * labels and remembers that choice; below `md` it is a top bar whose menu
 * button opens the same page list in a drawer.
 */
export default function AppNavigation() {
  const { currentPage, navigateTo } = useNavigation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsHelpOpen, setSettingsHelpOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [collapsed, setCollapsed] = useState(() => {
    // Storage throws in private windows and when site data is blocked
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    } catch {
      // Fall back to the screen width
    }
    return initialSidebarCollapsed(stored, window.innerWidth);
  });

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    } catch {
      // The choice lasts for this visit only
    }
  };

  // The native dialog traps focus, closes on Escape and returns focus to the menu button
  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    if (drawerOpen && !drawer.open) drawer.showModal();
    if (!drawerOpen && drawer.open) drawer.close();
  }, [drawerOpen]);

  // A drawer left open while the window widens to desktop would keep the page inert
  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const closeOnDesktop = () => {
      if (desktop.matches) setDrawerOpen(false);
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  const selectFromDrawer = (page: AppPage) => {
    navigateTo(page);
    setDrawerOpen(false);
  };

  return (
    <>
      {/* Mobile: top bar */}
      <header className="md:hidden flex items-center gap-2 h-14 px-2 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={iconButtonClass}
          aria-label="Open menu"
          aria-expanded={drawerOpen}
          aria-controls="app-drawer"
        >
          <MenuIcon path={ICON_MENU} />
        </button>
        <p className="flex-1 font-medium text-gray-800 dark:text-gray-100" aria-live="polite">
          {labelForPage(currentPage)}
        </p>
      </header>

      {/* Mobile: drawer */}
      <dialog
        id="app-drawer"
        ref={drawerRef}
        aria-label="Main navigation"
        onClose={() => setDrawerOpen(false)}
        // A click on the backdrop lands on the dialog itself; the panel covers everything else
        onClick={(event) => {
          if (event.target === event.currentTarget) setDrawerOpen(false);
        }}
        // Keep keys meant for the menu away from the page's own shortcuts on window
        onKeyDown={(event) => event.stopPropagation()}
        className="md:hidden m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-transparent backdrop:bg-black/50"
      >
        <div className="flex flex-col h-full p-3 bg-gray-50 dark:bg-gray-950 border-r border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <span className="px-3 text-lg font-light text-gray-800 dark:text-gray-100">
              Fretboard Lab 🎸
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className={iconButtonClass}
              aria-label="Close menu"
            >
              <MenuIcon path={ICON_CLOSE} />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto" aria-label="Pages">
            <PageList compact={false} currentPage={currentPage} onSelect={selectFromDrawer} />
          </nav>
          <div className="flex items-center gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
            <ShareButton />
            <ThemeToggle />
            <HandednessToggle />
            {/* The help is not a <dialog>, so it can't sit above one. Closing the drawer
                here, before the help renders, also lets the help keep focus: closing it
                in the effect would hand focus back to the menu button afterwards. */}
            <SettingsHelpButton
              onClick={() => {
                drawerRef.current?.close();
                setDrawerOpen(false);
                setSettingsHelpOpen(true);
              }}
            />
          </div>
        </div>
      </dialog>

      {/* Desktop: sidebar */}
      <aside
        className={`
          hidden md:flex flex-col shrink-0 sticky top-0 h-dvh p-3 gap-3
          bg-gray-50 dark:bg-gray-950 border-r border-gray-200 dark:border-gray-700
          transition-[width] duration-200
          ${collapsed ? 'w-20' : 'w-56'}
        `}
      >
        <div className={`flex items-center h-8 ${collapsed ? 'justify-center' : 'px-3'}`}>
          <span className="text-xl font-light text-gray-800 dark:text-gray-100">
            {collapsed ? (
              <span role="img" aria-label="Fretboard Lab">
                🎸
              </span>
            ) : (
              'Fretboard Lab 🎸'
            )}
          </span>
        </div>
        {/* Sits on the sidebar's right border, level with the logo; the sticky aside positions it */}
        <button
          type="button"
          onClick={toggleCollapsed}
          className="
            absolute z-10 top-4 right-0 translate-x-1/2
            flex items-center justify-center w-6 h-6 rounded-full
            bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-sm
            text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-100
            cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-400
          "
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
          aria-expanded={!collapsed}
          aria-controls="app-sidebar-pages"
          title={collapsed ? 'Expand menu' : 'Collapse menu'}
        >
          <MenuIcon path={collapsed ? ICON_EXPAND : ICON_COLLAPSE} className="w-3.5 h-3.5" />
        </button>
        <nav id="app-sidebar-pages" className="flex-1 overflow-y-auto" aria-label="Main navigation">
          <PageList compact={collapsed} currentPage={currentPage} onSelect={navigateTo} />
        </nav>
        <div
          className={`flex gap-2 pt-3 border-t border-gray-200 dark:border-gray-700 ${collapsed ? 'flex-col items-center' : 'items-center justify-between'}`}
        >
          <ShareButton />
          <ThemeToggle />
          <HandednessToggle />
          <SettingsHelpButton onClick={() => setSettingsHelpOpen(true)} />
        </div>
      </aside>
      <SettingsHelp isOpen={settingsHelpOpen} onClose={() => setSettingsHelpOpen(false)} />
    </>
  );
}
