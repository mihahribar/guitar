import { useEffect } from 'react';
import { isNotAShortcut } from '../utils/shortcuts';

interface TempoKeyboard {
  /** Shortcuts are ignored while false, e.g. while a modal is open */
  enabled?: boolean;
  onTogglePlay: () => void;
  /** Called with the BPM delta to apply */
  onBpmChange: (delta: number) => void;
  /** The page's own key, lower case, e.g. `t` for tap tempo */
  letter: string;
  onLetter: () => void;
}

const BPM_STEP = 1;
const BPM_SHIFT_STEP = 10;

/**
 * Keyboard shortcuts shared by the metronome and the rhythm page
 *
 * @keyboardShortcuts
 * - Space: start/stop
 * - Arrow Up/Down: raise/lower the tempo by 1 BPM; with Shift, by 10
 * - The page's letter: tap tempo on the metronome, randomize on the rhythm page
 */
export function useTempoKeyboard({
  enabled = true,
  onTogglePlay,
  onBpmChange,
  letter,
  onLetter,
}: TempoKeyboard) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isNotAShortcut(event)) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      // A held key repeats; start/stop and the letter want one press each
      if (event.repeat && (key === ' ' || key === letter)) return;

      const step = event.shiftKey ? BPM_SHIFT_STEP : BPM_STEP;
      const actions: Record<string, () => void> = {
        // Space also stops page scroll and a focused button from being clicked as well
        ' ': onTogglePlay,
        ArrowUp: () => onBpmChange(step),
        ArrowDown: () => onBpmChange(-step),
        [letter]: onLetter,
      };
      const action = actions[key];
      if (!action) return;
      event.preventDefault();
      action();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onTogglePlay, onBpmChange, letter, onLetter]);
}
