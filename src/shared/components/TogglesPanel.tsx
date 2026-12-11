import type { ReactNode } from 'react';
import { switchListClass } from './voicing/styles';
import Kbd from './Kbd';

/** A keyboard shortcut listed in the panel, as in `0` "all shapes" */
interface PanelShortcut {
  keys: readonly string[];
  action: string;
}

/**
 * The view switches under a pattern page's fretboard, above a grey box that
 * describes what the neck shows and lists the page's keyboard shortcuts. Used
 * by CAGED, 3NPS, Arpeggios, Triads and 7ths.
 */
export default function TogglesPanel({
  switches,
  shortcuts,
  children,
}: {
  switches: ReactNode;
  shortcuts: readonly PanelShortcut[];
  /** The box's lines: a title line first, then the selection summary and the colour legend */
  children: ReactNode;
}) {
  return (
    <div className="mt-6">
      <section className="mb-4" aria-label="View mode controls">
        <div className={switchListClass}>{switches}</div>
      </section>

      <div className="text-left sm:text-center text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/60 ring-1 ring-gray-900/5 dark:ring-white/5 rounded-xl px-5 py-4">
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
      </div>
    </div>
  );
}
