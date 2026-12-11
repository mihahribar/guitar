import { useEffect } from 'react';
import { isNotAShortcut } from '@/shared/utils/shortcuts';
import { neckArrows } from '@/shared/utils/handedness';
import { useHandedness } from '@/shared/hooks/handedness';
import type { ProgressionActions } from './useProgressionState';

/**
 * Keyboard shortcuts for the progressions page
 *
 * @keyboardShortcuts
 * - Arrow Left/Right: previous/next chord, wrapping at both ends
 * - Shift+Arrow Left/Right: move the first chord down/up the neck, swapped when
 *   left-handed so the arrow matches the mirrored screen
 * - Arrow Up/Down: move to the string set toward the high/low strings
 * - N: toggle note names on the whole fretboard
 */
export function useProgressionKeyboard(actions: ProgressionActions) {
  const { leftHanded } = useHandedness();
  useEffect(() => {
    // ← and → step through the chord list as written; with Shift they move the
    // first chord along the neck, so they follow the (possibly mirrored) screen
    const arrows = neckArrows(leftHanded);
    const handleKeyPress = (event: KeyboardEvent) => {
      if (isNotAShortcut(event)) return;

      const handlers: Record<string, (() => void) | undefined> = {
        ...(event.shiftKey
          ? { [arrows.down]: actions.firstPrevious, [arrows.up]: actions.firstNext }
          : { ArrowLeft: actions.previousChord, ArrowRight: actions.nextChord }),
        ArrowUp: actions.setsUp,
        ArrowDown: actions.setsDown,
        n: actions.toggleAllNotes,
        N: actions.toggleAllNotes,
      };
      const handler = handlers[event.key];
      if (!handler) return;
      event.preventDefault();
      handler();
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [actions, leftHanded]);
}
