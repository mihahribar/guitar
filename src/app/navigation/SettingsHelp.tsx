import type { ReactNode } from 'react';
import Modal from '@/shared/components/Modal';
import { ShareIcon } from '@/shared/components/ShareButton';
import { NeckIcon } from '../handedness/HandednessToggle';
import { MoonIcon, SunIcon } from '../theme/ThemeToggle';

/** The ? next to the share, theme and handedness buttons */
export function SettingsHelpButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="p-2 sm:px-2.5 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
      aria-label="What these buttons do"
      title="What these buttons do"
    >
      <svg
        aria-hidden="true"
        className="w-5 h-5 text-gray-800 dark:text-gray-200"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        {/* The ? at three quarters size inside a full circle; its stroke is widened
            by the same factor, so it draws as thick as the circle */}
        <path
          transform="translate(12 12) scale(0.75) translate(-12 -12)"
          strokeWidth={2 / 0.75}
          d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01"
        />
      </svg>
    </button>
  );
}

/** An icon on the same grey tile as its button, so the help matches what is on screen */
function Tile({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex p-2 rounded-lg bg-gray-100 dark:bg-gray-700">{children}</span>
  );
}

const SETTINGS: readonly { name: string; icons: ReactNode; text: string }[] = [
  {
    name: 'Share link',
    icons: (
      <Tile>
        <ShareIcon />
      </Tile>
    ),
    text: 'Copies a link to this page with everything you have set on it, such as the key, the shapes and the position on the neck. Whoever opens it sees exactly what you see. On a phone it opens the share sheet.',
  },
  {
    name: 'Light or dark',
    icons: (
      <>
        <Tile>
          <MoonIcon />
        </Tile>
        <Tile>
          <SunIcon />
        </Tile>
      </>
    ),
    text: 'Switches the colours between light and dark. The button shows the moon in light mode and the sun in dark mode. This device remembers your choice.',
  },
  {
    name: 'Left-handed',
    icons: (
      <>
        <Tile>
          <NeckIcon />
        </Tile>
        <Tile>
          <NeckIcon leftHanded />
        </Tile>
      </>
    ),
    text: 'Mirrors the neck and the chord box, so the nut sits on the right, as you see your own guitar. The icon shows which side the nut is on. The arrow keys follow the screen, so ← moves up the neck. This device remembers your choice, and a shared link never changes it.',
  },
];

/** Explains the share, theme and handedness buttons */
export function SettingsHelp({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="What these buttons do">
      <ul className="p-4 space-y-5 text-sm leading-relaxed">
        {SETTINGS.map(({ name, icons, text }) => (
          <li key={name} className="flex gap-3">
            <div className="flex shrink-0 gap-1 self-start w-[5.25rem]">{icons}</div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{name}</h3>
              <p className="text-gray-700 dark:text-gray-300">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
