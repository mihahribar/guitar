import type { ReactNode } from 'react';

/**
 * Keycap badge for the keyboard hint line under each system's controls.
 */
function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded border border-gray-900/15 border-b-2 bg-white text-gray-700 font-sans text-[11px] leading-none dark:border-white/15 dark:bg-gray-800 dark:text-gray-300">
      {children}
    </kbd>
  );
}

export default Kbd;
