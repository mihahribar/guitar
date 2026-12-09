import { useEffect } from 'react';
import { isNotAShortcut } from '@/shared/utils/shortcuts';

interface UseFifthsKeyboardProps {
  /** `1` clockwise (sharpward), `-1` counterclockwise (flatward) */
  onStep: (direction: 1 | -1) => void;
  onRelative: () => void;
}

/**
 * Keyboard shortcuts for the circle of fifths
 *
 * @keyboardShortcuts
 * - Arrow Right/Left: one fifth clockwise/counterclockwise
 * - Arrow Up/Down: the relative major or minor
 */
export function useFifthsKeyboard({ onStep, onRelative }: UseFifthsKeyboardProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isNotAShortcut(event)) return;

      switch (event.key) {
        case 'ArrowRight':
          event.preventDefault();
          onStep(1);
          break;
        case 'ArrowLeft':
          event.preventDefault();
          onStep(-1);
          break;
        case 'ArrowUp':
        case 'ArrowDown':
          event.preventDefault();
          onRelative();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStep, onRelative]);
}
