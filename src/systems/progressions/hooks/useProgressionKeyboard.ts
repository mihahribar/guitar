import { useEffect } from 'react';
import { isNotAShortcut } from '@/shared/hooks/useVoicingKeyboard';
import type { ProgressionActions } from './useProgressionState';

/**
 * Keyboard shortcuts for the progressions page
 *
 * @keyboardShortcuts
 * - Arrow Left/Right: previous/next chord, wrapping at both ends
 * - Shift+Arrow Left/Right: move the first chord down/up the neck
 * - Arrow Up/Down: move to the string set toward the high/low strings
 */
export function useProgressionKeyboard(actions: ProgressionActions) {
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (isNotAShortcut(event)) return;

      const handlers: Record<string, (() => void) | undefined> = {
        ArrowLeft: event.shiftKey ? actions.firstPrevious : actions.previousChord,
        ArrowRight: event.shiftKey ? actions.firstNext : actions.nextChord,
        ArrowUp: actions.setsUp,
        ArrowDown: actions.setsDown,
      };
      const handler = handlers[event.key];
      if (!handler) return;
      event.preventDefault();
      handler();
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [actions]);
}
