import type { ReactNode } from 'react';

/** The grey card that holds a page's controls */
export function Panel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section
      aria-label={label}
      className="rounded-xl p-6 bg-gray-50 ring-1 ring-gray-900/5 dark:bg-gray-800/60 dark:ring-white/5 space-y-6"
    >
      {children}
    </section>
  );
}
