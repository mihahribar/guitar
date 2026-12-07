import { useEffect } from 'react';

interface UseMetronomeKeyboardProps {
  onTogglePlay: () => void;
  /** Called with the BPM delta to apply */
  onBpmChange: (delta: number) => void;
  onTap: () => void;
}

const BPM_STEP = 1;
const BPM_SHIFT_STEP = 10;

/**
 * Keyboard shortcuts for the metronome
 *
 * @keyboardShortcuts
 * - Space: start/stop
 * - Arrow Up/Down: raise/lower the tempo by 1 BPM; with Shift, by 10
 * - T: tap tempo
 */
export function useMetronomeKeyboard({
  onTogglePlay,
  onBpmChange,
  onTap,
}: UseMetronomeKeyboardProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      // A held key repeats; tapping and start/stop want one press each
      if (event.repeat && (event.key === ' ' || event.key.toLowerCase() === 't')) return;

      const step = event.shiftKey ? BPM_SHIFT_STEP : BPM_STEP;
      switch (event.key) {
        case ' ':
          // Also stops page scroll and a focused button from being clicked as well
          event.preventDefault();
          onTogglePlay();
          break;
        case 'ArrowUp':
          event.preventDefault();
          onBpmChange(step);
          break;
        case 'ArrowDown':
          event.preventDefault();
          onBpmChange(-step);
          break;
        case 't':
        case 'T':
          event.preventDefault();
          onTap();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onTogglePlay, onBpmChange, onTap]);
}
