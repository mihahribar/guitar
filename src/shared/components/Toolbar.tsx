import { useId, type ReactNode } from 'react';
import { useDetailsOpen } from '../hooks/detailsOpen';
import { neckCardClass, toolbarButtonClass, toolbarStateClass } from './voicing/styles';

const barClass = 'flex flex-wrap items-center gap-1';

/** Continues the neck card: no line above it, and only its bottom corners rounded */
const joinedClass = `${barClass} ${neckCardClass} rounded-b-lg px-1.5 pb-2 sm:px-3.5 sm:pb-3 [clip-path:inset(0_-8px_-8px_-8px)]`;

/** A grey bar of its own, under controls that have no neck card */
const looseClass = `${barClass} rounded-lg bg-gray-50 p-1.5 ring-1 ring-gray-900/5 dark:bg-gray-800/60 dark:ring-white/5`;

interface ToolbarProps {
  /** Name of the toolbar for screen readers */
  label: string;
  /** Joined to the neck card above it, which then takes `joined` too */
  joined?: boolean;
  /** The on/off buttons, each followed by any control it shows */
  children: ReactNode;
  /** One line under the toolbar that is always shown, such as what the neck shows */
  caption?: ReactNode;
  /** Shown under the caption while the info button is on */
  details?: ReactNode;
}

/**
 * The on/off buttons of a page in one row, with an info button at the end that
 * opens the page's details. Whether the details are open is the player's choice
 * and is remembered across pages.
 */
export default function Toolbar({
  label,
  joined = false,
  children,
  caption,
  details,
}: ToolbarProps) {
  const [open, toggleOpen] = useDetailsOpen();
  const detailsId = useId();

  return (
    <div>
      <section className={joined ? joinedClass : looseClass} aria-label={label}>
        {children}
        {details && (
          <button
            type="button"
            onClick={toggleOpen}
            className={`${toolbarButtonClass} ${toolbarStateClass(open)} ml-auto w-8 justify-center px-0`}
            aria-expanded={open}
            aria-controls={detailsId}
            aria-label={open ? 'Hide details' : 'Show details'}
            title={open ? 'Hide details' : 'Show details'}
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5M12 8h.01" />
            </svg>
          </button>
        )}
      </section>

      {caption && (
        <p className="mt-3 text-sm font-medium text-gray-900 sm:text-center dark:text-gray-100">
          {caption}
        </p>
      )}

      {details && (
        <div
          id={detailsId}
          hidden={!open}
          className="mt-3 rounded-xl bg-gray-50 px-5 py-4 text-sm text-gray-600 ring-1 ring-gray-900/5 sm:text-center dark:bg-gray-800/60 dark:text-gray-400 dark:ring-white/5"
        >
          {details}
        </div>
      )}
    </div>
  );
}
