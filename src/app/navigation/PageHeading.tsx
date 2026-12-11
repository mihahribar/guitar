import { useState } from 'react';
import HelpModal from '@/shared/components/HelpModal';
import { InfoIcon, infoButtonClass } from '@/shared/components/InfoOverlay';
import { toolbarStateClass } from '@/shared/components/voicing/styles';
import { useNavigation } from './navigationContext';
import { titleForPage } from './navItems';
import { PAGE_HELP } from './pageHelp';

/**
 * The page's title as "Group / Page", with an ⓘ after it that opens the page's
 * explanation. The mobile top bar and the desktop page header both show it.
 */
export default function PageHeading() {
  const { currentPage } = useNavigation();
  const [helpOpen, setHelpOpen] = useState(false);
  const { group, label } = titleForPage(currentPage);
  const help = PAGE_HELP[currentPage];

  return (
    <div className="flex min-w-0 items-center gap-1">
      <h1 className="truncate text-gray-500 dark:text-gray-400" aria-live="polite">
        {group}
        <span className="mx-2 text-gray-300 dark:text-gray-600">/</span>
        <span className="font-medium text-gray-800 dark:text-gray-100">{label}</span>
      </h1>
      <button
        type="button"
        onClick={() => setHelpOpen(true)}
        className={`${infoButtonClass} ${toolbarStateClass(false)}`}
        aria-haspopup="dialog"
        aria-label={help.title}
        title={help.title}
      >
        <InfoIcon />
      </button>
      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} content={help} />
    </div>
  );
}
