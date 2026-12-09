import { useEffect } from 'react';
import { isNotAShortcut } from '@/shared/utils/shortcuts';

interface UseNotesKeyboardProps {
  onNextRoot: () => void;
  onPreviousRoot: () => void;
  onToggleAllNotes: () => void;
}

/**
 * Keyboard shortcuts for the note explorer
 *
 * @keyboardShortcuts
 * - Arrow Left/Right: move the selected note down/up a semitone
 * - N: toggle note names on the whole fretboard
 */
export function useNotesKeyboard({
  onNextRoot,
  onPreviousRoot,
  onToggleAllNotes,
}: UseNotesKeyboardProps) {
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (isNotAShortcut(event)) return;

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          onPreviousRoot();
          break;
        case 'ArrowRight':
          event.preventDefault();
          onNextRoot();
          break;
        case 'n':
        case 'N':
          event.preventDefault();
          onToggleAllNotes();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [onNextRoot, onPreviousRoot, onToggleAllNotes]);
}
