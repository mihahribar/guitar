import type { ReactNode } from 'react';
import { useHandedness } from '../hooks/handedness';
import { navButtonClass } from './voicing/styles';

const CHEVRON_PATHS = {
  left: 'M15 19l-7-7 7-7',
  right: 'M9 5l7 7-7 7',
  up: 'M5 15l7-7 7 7',
  down: 'M19 9l-7 7-7-7',
} as const;

/** A small arrow for a nav button */
export function Chevron({ direction }: { direction: keyof typeof CHEVRON_PATHS }) {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d={CHEVRON_PATHS[direction]}
      />
    </svg>
  );
}

interface NeckStepperProps {
  onDown: () => void;
  onUp: () => void;
  downLabel: string;
  upLabel: string;
  /** Modifier shown before the arrow in each tooltip, e.g. `⇧` */
  keyPrefix?: string;
  /** Gap and text classes of the row */
  className: string;
  /** What sits between the two buttons */
  children: ReactNode;
}

/**
 * Two buttons that move something down and up the neck, around `children`.
 * The left button moves it left on screen, which is up the neck when
 * left-handed, so the buttons swap actions on a mirrored neck.
 */
export default function NeckStepper({
  onDown,
  onUp,
  downLabel,
  upLabel,
  keyPrefix = '',
  className,
  children,
}: NeckStepperProps) {
  const { leftHanded } = useHandedness();
  const down = { onClick: onDown, label: downLabel };
  const up = { onClick: onUp, label: upLabel };
  const [leftButton, rightButton] = leftHanded ? [up, down] : [down, up];

  return (
    <div className={`flex items-center ${className}`}>
      <button
        type="button"
        onClick={leftButton.onClick}
        className={navButtonClass}
        aria-label={leftButton.label}
        title={`${leftButton.label} (${keyPrefix}←)`}
      >
        <Chevron direction="left" />
      </button>
      {children}
      <button
        type="button"
        onClick={rightButton.onClick}
        className={navButtonClass}
        aria-label={rightButton.label}
        title={`${rightButton.label} (${keyPrefix}→)`}
      >
        <Chevron direction="right" />
      </button>
    </div>
  );
}
