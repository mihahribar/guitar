import type { ReactNode } from 'react';
import ShortcutList, { type ShortcutGroup } from './ShortcutList';
import Toolbar from './Toolbar';

/**
 * The toolbar joined to the bottom of a pattern page's fretboard, the line that
 * names what the neck shows, and the details behind the info button with the
 * page's keyboard shortcuts. Used by CAGED, 3NPS, Arpeggios, Triads and 7ths;
 * their `FretboardDisplay` takes `joined`.
 */
export default function TogglesPanel({
  switches,
  hint,
  shortcuts,
  caption,
  children,
}: {
  switches: ReactNode;
  /** How the pattern chips work, as in "Tap positions to stack them." Phones only: the
      shortcut list, hidden on a phone, gives the same as a click row */
  hint: string;
  /** The page's keyboard shortcuts, in groups */
  shortcuts: readonly ShortcutGroup[];
  /** What the neck shows, in one line */
  caption: ReactNode;
  /** The details above the shortcuts: an `InfoDetails` */
  children: ReactNode;
}) {
  return (
    <Toolbar
      label="View mode controls"
      joined
      caption={caption}
      details={
        <>
          {children}
          <p className="mt-3 text-left text-xs text-gray-500 md:hidden dark:text-gray-400">
            {hint}
          </p>
          <ShortcutList groups={shortcuts} />
        </>
      }
    >
      {switches}
    </Toolbar>
  );
}
