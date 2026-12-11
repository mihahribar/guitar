import type { ReactNode } from 'react';
import Kbd from './Kbd';
import Toolbar from './Toolbar';

/** A keyboard shortcut listed in the details, as in `0` "all shapes" */
interface PanelShortcut {
  keys: readonly string[];
  action: string;
}

/**
 * The toolbar joined to the bottom of a pattern page's fretboard, the line that
 * names what the neck shows, and the details behind the info button with the
 * page's keyboard shortcuts. Used by CAGED, 3NPS, Arpeggios, Triads and 7ths;
 * their `FretboardDisplay` takes `joined`.
 */
export default function TogglesPanel({
  switches,
  shortcuts,
  caption,
  children,
}: {
  switches: ReactNode;
  shortcuts: readonly PanelShortcut[];
  /** What the neck shows, in one line */
  caption: ReactNode;
  /** The details: the selection summary and the colour legend */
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
          <ul
            className="hidden md:flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-3 text-xs text-gray-500 dark:text-gray-400"
            aria-label="Keyboard shortcuts"
          >
            {shortcuts.map(({ keys, action }) => (
              <li key={action} className="flex items-center gap-1">
                {keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
                <span className="ml-0.5">{action}</span>
              </li>
            ))}
          </ul>
        </>
      }
    >
      {switches}
    </Toolbar>
  );
}
