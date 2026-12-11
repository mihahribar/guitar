import type { ReactNode, Ref } from 'react';
import { toolbarButtonClass, toolbarStateClass } from './voicing/styles';

/**
 * The ⓘ button that opens a page's info overlay. The button and the overlay are
 * separate so a toolbar can keep the button in its row and the overlay outside it;
 * `useInfoOverlay` ties the two together.
 */
export function InfoButton({
  open,
  onToggle,
  controls,
  ref,
  className = '',
}: {
  open: boolean;
  onToggle: () => void;
  /** The overlay's id */
  controls: string;
  ref: Ref<HTMLButtonElement>;
  className?: string;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onToggle}
      className={`${infoButtonClass} ${toolbarStateClass(open)} ${className}`}
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? 'Hide details' : 'Show details'}
      title={open ? 'Hide details' : 'Show details'}
    >
      <InfoIcon />
    </button>
  );
}

/** The ⓘ drawn in strokes, sized by `className` */
export function InfoIcon({
  className = 'h-5 w-5 shrink-0',
  strokeWidth = 1.5,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  );
}

/** Classes of an ⓘ button: a square toolbar button */
export const infoButtonClass = `${toolbarButtonClass} w-8 justify-center px-0`;

/** The details, floating above the nearest positioned ancestor and as wide as it */
export function InfoOverlay({
  open,
  id,
  ref,
  children,
}: {
  open: boolean;
  id: string;
  ref: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  return (
    <div
      ref={ref}
      id={id}
      hidden={!open}
      className="absolute right-0 bottom-full z-20 mb-2 w-full max-w-xl overflow-y-auto rounded-xl bg-white px-5 py-4 text-sm text-gray-600 shadow-lg ring-1 ring-gray-900/10 dark:bg-gray-800 dark:text-gray-400 dark:ring-white/10"
    >
      {children}
    </div>
  );
}
