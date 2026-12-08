import { useEffect } from 'react';
import { DEGREE_SEMITONES } from '../constants';

interface UseNotesKeyboardProps {
  onNextRoot: () => void;
  onPreviousRoot: () => void;
  onToggleTone: (tone: number) => void;
  onSoloTone: (tone: number) => void;
  onToggleAllTones: () => void;
  onToggleLabels: () => void;
}

/** Physical number-row keys, so the shortcuts survive Shift turning "1" into "!" */
const DEGREE_KEY_CODES = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'];

/** The tone a number key selects: 1 is R, 3 is the major 3rd, 7 the major 7th */
function toneFromKey(event: KeyboardEvent): number | undefined {
  const codeIndex = DEGREE_KEY_CODES.indexOf(event.code);
  if (codeIndex >= 0) return DEGREE_SEMITONES[codeIndex];
  const digit = Number(event.key);
  return digit >= 1 && digit <= DEGREE_SEMITONES.length ? DEGREE_SEMITONES[digit - 1] : undefined;
}

/**
 * Keyboard shortcuts for the note and interval map
 *
 * @keyboardShortcuts
 * - Arrow Left/Right: move the root down/up a semitone, keeping the lit tones
 * - 1-7: add or remove that scale degree (R, 2, 3, 4, 5, 6, 7); Shift+1-7 shows it on its own
 * - 0: light every tone, or collapse back to the root
 * - N: switch the labels between note names and intervals
 */
export function useNotesKeyboard({
  onNextRoot,
  onPreviousRoot,
  onToggleTone,
  onSoloTone,
  onToggleAllTones,
  onToggleLabels,
}: UseNotesKeyboardProps) {
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const tone = toneFromKey(event);
      if (tone !== undefined) {
        event.preventDefault();
        if (event.shiftKey) {
          onSoloTone(tone);
        } else {
          onToggleTone(tone);
        }
        return;
      }

      if (event.code === 'Digit0' || event.key === '0') {
        event.preventDefault();
        onToggleAllTones();
        return;
      }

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
          onToggleLabels();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [onNextRoot, onPreviousRoot, onToggleTone, onSoloTone, onToggleAllTones, onToggleLabels]);
}
