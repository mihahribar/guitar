import type { ReactNode } from 'react';
import { InfoButton, InfoOverlay } from './InfoOverlay';
import { useInfoOverlay } from '../hooks/infoOverlay';
import { neckCardClass } from './voicing/styles';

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
  /** Shown over the neck while the info button is on */
  details?: ReactNode;
}

/**
 * The on/off buttons of a page in one row, with an info button at the end that
 * opens the page's details in an overlay above it. Escape or a press outside
 * closes the overlay.
 */
export default function Toolbar({
  label,
  joined = false,
  children,
  caption,
  details,
}: ToolbarProps) {
  const { open, toggle, buttonRef, overlayRef, id } = useInfoOverlay();

  return (
    <div className="relative">
      <section className={joined ? joinedClass : looseClass} aria-label={label}>
        {children}
        {details && (
          <InfoButton
            open={open}
            onToggle={toggle}
            controls={id}
            ref={buttonRef}
            className="ml-auto"
          />
        )}
      </section>

      {caption && (
        <p className="mt-3 text-sm font-medium text-gray-900 sm:text-center dark:text-gray-100">
          {caption}
        </p>
      )}

      {details && (
        <InfoOverlay open={open} id={id} ref={overlayRef}>
          {details}
        </InfoOverlay>
      )}
    </div>
  );
}
