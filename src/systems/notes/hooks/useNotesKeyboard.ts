import { useEffect } from 'react';
import { isNotAShortcut } from '@/shared/utils/shortcuts';
import { neckArrows } from '@/shared/utils/handedness';
import { useHandedness } from '@/shared/hooks/handedness';

interface UseNotesKeyboardProps {
  onNextRoot: () => void;
  onPreviousRoot: () => void;
  onToggleAllNotes: () => void;
}

/**
 * Keyboard shortcuts for the note explorer
 *
 * @keyboardShortcuts
 * - Arrow Left/Right: move the selected note down/up a semitone, swapped when
 *   left-handed so the arrow matches the mirrored screen
 * - N: toggle note names on the whole fretboard
 */
export function useNotesKeyboard({
  onNextRoot,
  onPreviousRoot,
  onToggleAllNotes,
}: UseNotesKeyboardProps) {
  const { leftHanded } = useHandedness();
  useEffect(() => {
    const arrows = neckArrows(leftHanded);
    const handleKeyPress = (event: KeyboardEvent) => {
      if (isNotAShortcut(event)) return;

      if (event.key === arrows.down || event.key === arrows.up) {
        event.preventDefault();
        if (event.key === arrows.up) onNextRoot();
        else onPreviousRoot();
        return;
      }

      switch (event.key) {
        case 'n':
        case 'N':
          event.preventDefault();
          onToggleAllNotes();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [leftHanded, onNextRoot, onPreviousRoot, onToggleAllNotes]);
}
