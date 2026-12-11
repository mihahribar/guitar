import { useState } from 'react';
import type { HelpContent } from '../types/help';
import HelpModal from './HelpModal';

interface SystemHelpProps {
  /** The explanation for the learning system on this page */
  content: HelpContent;
}

/**
 * Quiet "What is this?" footer for a learning system page.
 *
 * Sits under the page controls so it never competes with them, and opens a
 * short plain-language explanation with links to go deeper.
 */
export default function SystemHelp({ content }: SystemHelpProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mt-8 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {content.teaser}{' '}
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="font-medium text-gray-900 underline decoration-gray-900/30 underline-offset-4 hover:decoration-gray-900 focus:outline-none focus-visible:decoration-2 dark:text-gray-100 dark:decoration-white/30 dark:hover:decoration-white cursor-pointer"
        >
          What is this? <span aria-hidden="true">&rarr;</span>
        </button>
      </p>

      <HelpModal isOpen={isOpen} onClose={() => setIsOpen(false)} content={content} />
    </div>
  );
}
