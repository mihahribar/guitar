import { memo, type ReactNode } from 'react';
import { toolbarButtonClass, toolbarStateClass } from './voicing/styles';

type ToolbarToggleColor = 'ink' | 'green' | 'blue' | 'violet' | 'orange';

// Full class names so Tailwind can detect them at build time
const DOT_CLASSES: Record<ToolbarToggleColor, string> = {
  ink: 'bg-gray-900 dark:bg-gray-100',
  green: 'bg-green-600 dark:bg-green-500',
  blue: 'bg-blue-600 dark:bg-blue-500',
  violet: 'bg-violet-600 dark:bg-violet-500',
  orange: 'bg-orange-500',
};

interface ToolbarToggleProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
  color: ToolbarToggleColor;
  ariaLabel: string;
  /** Shown right after the button while it is on, such as a related select */
  children?: ReactNode;
}

/**
 * An on/off button in a toolbar, shared across systems. Its dot takes the colour
 * of what it draws on the neck, or ink when it draws no colour, and is hollow
 * while the button is off.
 */
function ToolbarToggle({
  label,
  checked,
  onToggle,
  color,
  ariaLabel,
  children,
}: ToolbarToggleProps) {
  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        className={`${toolbarButtonClass} ${toolbarStateClass(checked)}`}
        aria-pressed={checked}
        aria-label={ariaLabel}
      >
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
            checked ? DOT_CLASSES[color] : 'ring-[1.5px] ring-inset ring-current opacity-60'
          }`}
          aria-hidden="true"
        />
        {label}
      </button>
      {checked && children}
    </>
  );
}

export default memo(ToolbarToggle);
