import type { ReactNode } from 'react';

/**
 * The view switches under a pattern page's fretboard, above a grey box that
 * describes what the neck shows. Used by CAGED, 3NPS, Arpeggios, Triads and 7ths.
 */
export default function TogglesPanel({
  switches,
  children,
}: {
  switches: ReactNode;
  /** The box's lines, such as the selection summary and the colour legend */
  children: ReactNode;
}) {
  return (
    <div className="mt-6">
      <section className="mb-4" aria-label="View mode controls">
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">{switches}</div>
      </section>

      <div className="text-center text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
        {children}
      </div>
    </div>
  );
}
