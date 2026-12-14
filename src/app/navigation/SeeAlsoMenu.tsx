import { useId, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { useDismiss } from '@/shared/hooks/dismiss';
import { useFretCount } from '@/shared/hooks/fretCount';
import { useNavigation } from './navigationContext';
import { hasRelatedLinks, type AppPage } from './pages';
import type { RelatedLink } from './relatedLinks';

/**
 * The link builder imports every system's link format, so it loads on the
 * first open instead of growing the first page load
 */
const loadRelatedLinks = () => import('./relatedLinks');

/** Starts the load early; a failure shows on the click that needs it */
const preload = () => void loadRelatedLinks().catch(() => undefined);

/** Three arrows branching out of one node, the See also button's icon */
function SeeAlsoIcon() {
  return (
    <svg
      className="w-5 h-5 shrink-0"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <g strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}>
        <circle cx="4" cy="12" r="2" />
        <path d="M6 12h14m-3-3l3 3-3 3" />
        <path d="M5.5 10.5L13 3M8.5 3H13v4.5" />
        <path d="M5.5 13.5L13 21m-4.5 0H13v-4.5" />
      </g>
    </svg>
  );
}

/**
 * A plain left click, which the app handles itself. The browser handles any
 * other click, so a middle click or Cmd-click opens the link in a new tab.
 */
function isPlainClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * Links to other pages that show what this page shows now, from another
 * angle. The links are built from the address bar when the menu opens, so
 * they carry the current settings. Pages with nothing related hide the button.
 */
export default function SeeAlsoMenu() {
  const { currentPage, navigateTo } = useNavigation();
  const { fretCount } = useFretCount();
  // The page the menu was opened on, so moving to another page closes it
  const [openOn, setOpenOn] = useState<{ page: AppPage; links: RelatedLink[] } | null>(null);
  const open = openOn?.page === currentPage;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Stable across renders, so useDismiss does not re-subscribe on each one
  const [refs] = useState(() => [buttonRef, panelRef]);
  const [close] = useState(() => () => {
    setOpenOn(null);
    buttonRef.current?.focus();
  });
  useDismiss(open, refs, close);
  const panelId = useId();

  if (!hasRelatedLinks(currentPage)) return null;

  const toggle = () => {
    if (open) {
      setOpenOn(null);
      return;
    }
    // Read the settings now, before the page can change them
    const page = currentPage;
    const search = window.location.search;
    loadRelatedLinks().then(
      ({ relatedLinks }) => setOpenOn({ page, links: relatedLinks(page, search, fretCount) }),
      // A chunk missing after a deploy leaves the menu closed, and the next click tries again
      () => undefined
    );
  };

  const follow = (event: MouseEvent, { page, href }: RelatedLink) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    setOpenOn(null);
    navigateTo(page, new URL(href, window.location.origin).search);
  };

  // Keys pressed in the menu are not page shortcuts, as in the settings menu
  const onKeyDown = (event: KeyboardEvent) => {
    event.stopPropagation();
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      close();
    }
  };

  return (
    <div className="relative shrink-0" onKeyDown={onKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        // Start loading the links before the click, so the menu opens at once
        onPointerEnter={preload}
        onFocus={preload}
        className={`flex items-center gap-1.5 p-2 sm:px-2.5 rounded-lg text-sm text-gray-800 dark:text-gray-200 transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${open ? 'bg-gray-200 dark:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700'}`}
        aria-label="See also: this setup on other pages"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        title="See also"
      >
        <SeeAlsoIcon />
        <span className="hidden sm:inline">See also</span>
      </button>
      {open && openOn && (
        <div
          id={panelId}
          ref={panelRef}
          className="absolute right-0 top-full mt-2 z-30 w-72 max-w-[calc(100vw-1rem)] rounded-xl bg-white dark:bg-gray-800 p-1.5 shadow-xl ring-1 ring-gray-900/10 dark:ring-white/10"
        >
          {openOn.links.length > 0 ? (
            <nav aria-label="See also">
              <ul className="flex flex-col gap-0.5">
                {openOn.links.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(event) => follow(event, item)}
                      className="flex items-baseline justify-between gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <span className="text-gray-900 dark:text-gray-100">{item.detail}</span>
                      <span className="shrink-0 text-xs text-gray-500 dark:text-gray-400">
                        {item.label}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : (
            <p className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
              No other page shows this setup.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
