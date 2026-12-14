import { useEffect } from 'react';
import { isNotAShortcut } from '@/shared/utils/shortcuts';

/**
 * Space runs the game's main action, such as Done or Next note. Pass null when
 * the round has no action for Space, and Space then does nothing.
 *
 * @keyboardShortcuts
 * - Space: the action on the dark button
 */
export function useSpaceKey(action: (() => void) | null) {
  useEffect(() => {
    if (!action) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== ' ' || event.repeat || isNotAShortcut(event)) return;
      // Also keeps a focused button from being clicked as well
      event.preventDefault();
      action();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [action]);
}
