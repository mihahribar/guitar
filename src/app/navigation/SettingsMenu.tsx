import { useId, useRef, useState } from 'react';
import { useDismiss } from '@/shared/hooks/dismiss';
import { FRET_COUNTS } from '@/shared/constants/fretboard';
import { useFretCount } from '@/shared/hooks/fretCount';
import { useHandedness } from '@/shared/hooks/handedness';
import { useTheme } from '../theme/themeContext';

/** A cog, the settings button's icon */
export function GearIcon() {
  return (
    <svg
      aria-hidden="true"
      className="w-5 h-5 text-gray-800 dark:text-gray-200"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

interface Option {
  label: string;
  selected: boolean;
  onSelect: () => void;
}

/**
 * One labelled setting with two or more options side by side. Each option is
 * a button with `aria-pressed`, so Tab, Enter and Space work and the arrow
 * keys stay free for the page.
 */
function SettingRow({ label, options }: { label: string; options: readonly Option[] }) {
  const labelId = useId();
  return (
    <div>
      <span
        id={labelId}
        className="block mb-1.5 text-xs font-medium text-gray-500 dark:text-gray-400"
      >
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        className="grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-lg bg-gray-100 dark:bg-gray-900"
      >
        {options.map(({ label: optionLabel, selected, onSelect }) => (
          <button
            key={optionLabel}
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
            className={`
              h-8 px-2 rounded-md text-sm whitespace-nowrap
              cursor-pointer transition-colors duration-150
              focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
              ${
                selected
                  ? 'bg-white text-gray-900 font-medium shadow-sm ring-1 ring-gray-900/10 dark:bg-gray-700 dark:text-white dark:ring-white/10'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
              }
            `}
          >
            {optionLabel}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * The gear button and its menu of per-player settings: the theme, the
 * handedness and the fret count. All three stay on this device and out of shared links. The menu opens
 * upwards from the nearest positioned ancestor, the row of header buttons, so
 * it lines up with the row's left edge in the sidebar and in the drawer.
 */
export default function SettingsMenu() {
  const { theme, toggleTheme } = useTheme();
  const { leftHanded, toggleHandedness } = useHandedness();
  const { fretCount, setFretCount } = useFretCount();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  // Stable across renders, so useDismiss does not re-subscribe on each one
  const [refs] = useState(() => [buttonRef, menuRef]);
  const [close] = useState(() => () => {
    setOpen(false);
    buttonRef.current?.focus();
  });
  useDismiss(open, refs, close);

  return (
    <div
      // Keys pressed in the menu are not page shortcuts, and Escape closes only the
      // menu, not the drawer around it
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          close();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`p-2 sm:px-2.5 rounded-lg transition-colors duration-200 cursor-pointer ${open ? 'bg-gray-200 dark:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700'}`}
        aria-label="Settings"
        aria-expanded={open}
        aria-controls={menuId}
        title="Settings"
      >
        <GearIcon />
      </button>
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="group"
          aria-label="Settings"
          className="
            absolute left-0 bottom-full mb-2 z-30 w-64 p-3 space-y-3
            rounded-xl bg-white dark:bg-gray-800 shadow-xl
            ring-1 ring-gray-900/10 dark:ring-white/10
          "
        >
          <SettingRow
            label="Theme"
            options={[
              {
                label: 'Light',
                selected: theme === 'light',
                onSelect: () => theme !== 'light' && toggleTheme(),
              },
              {
                label: 'Dark',
                selected: theme === 'dark',
                onSelect: () => theme !== 'dark' && toggleTheme(),
              },
            ]}
          />
          <SettingRow
            label="Neck"
            options={[
              {
                label: 'Right-handed',
                selected: !leftHanded,
                onSelect: () => leftHanded && toggleHandedness(),
              },
              {
                label: 'Left-handed',
                selected: leftHanded,
                onSelect: () => !leftHanded && toggleHandedness(),
              },
            ]}
          />
          <SettingRow
            label="Frets"
            options={FRET_COUNTS.map((count) => ({
              label: String(count),
              selected: fretCount === count,
              onSelect: () => setFretCount(count),
            }))}
          />
        </div>
      )}
    </div>
  );
}
