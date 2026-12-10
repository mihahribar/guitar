import type { ReactNode } from 'react';

/** A page's heading, with an optional line under it */
export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="text-center mb-8">
      <h1 className="text-2xl sm:text-3xl font-medium text-gray-900 dark:text-gray-100">{title}</h1>
      {children && <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{children}</p>}
    </header>
  );
}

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
