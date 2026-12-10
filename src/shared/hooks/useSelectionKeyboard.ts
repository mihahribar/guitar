import { useEffect, useRef } from 'react';
import { isNotAShortcut } from '../utils/shortcuts';
import { neckArrows } from '../utils/handedness';
import { useHandedness } from './handedness';

interface SelectionKeyboard {
  /** Number of patterns; the digits 1 to this select them */
  count: number;
  onToggle: (index: number) => void;
  onSolo: (index: number) => void;
  onToggleAll: () => void;
  onPrevious: () => void;
  onNext: () => void;
  /** ↑ and ↓; without them the arrows are left to the browser */
  onUp?: () => void;
  onDown?: () => void;
  onToggleWholeNeck: () => void;
  onToggleShowAllNotes: () => void;
  /** Page-specific letter shortcuts, keyed by the lower-case letter */
  letters?: Record<string, () => void>;
}

/**
 * The pattern a number key selects, if any. Reads the physical key first, so
 * the shortcut survives Shift turning "1" into "!".
 */
export function patternFromKey(
  event: Pick<KeyboardEvent, 'code' | 'key'>,
  count: number
): number | undefined {
  const digit = /^Digit\d$/.test(event.code) ? Number(event.code.slice(5)) : Number(event.key);
  return digit >= 1 && digit <= count ? digit - 1 : undefined;
}

/**
 * Keyboard shortcuts shared by the pattern pages (CAGED, 3NPS, Arpeggios, Triads, 7ths)
 *
 * @keyboardShortcuts
 * - Arrow Left/Right: walk the whole selection down/up the neck, swapped when
 *   left-handed so the arrow matches the mirrored screen
 * - Arrow Up/Down: the page's own step, when it has one
 * - 1-N: add or remove a pattern; Shift+1-N shows that pattern on its own
 * - 0: select every pattern, or collapse back to the leading one
 * - Space: toggle whole neck (CAGED passes its select-all here)
 * - N: toggle note names on the whole fretboard
 */
export function useSelectionKeyboard(keys: SelectionKeyboard) {
  // The listener reads the latest props, so it is added once
  const { leftHanded } = useHandedness();
  const latest = useRef({ ...keys, leftHanded });
  useEffect(() => {
    latest.current = { ...keys, leftHanded };
  });

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (isNotAShortcut(event)) return;
      const k = latest.current;

      const pattern = patternFromKey(event, k.count);
      if (pattern !== undefined) {
        event.preventDefault();
        if (event.shiftKey) k.onSolo(pattern);
        else k.onToggle(pattern);
        return;
      }

      const actions: Record<string, (() => void) | undefined> = {
        [neckArrows(k.leftHanded).down]: k.onPrevious,
        [neckArrows(k.leftHanded).up]: k.onNext,
        ArrowUp: k.onUp,
        ArrowDown: k.onDown,
        ' ': k.onToggleWholeNeck,
        n: k.onToggleShowAllNotes,
        ...k.letters,
      };
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const action = event.code === 'Digit0' || key === '0' ? k.onToggleAll : actions[key];
      if (!action) return;
      event.preventDefault();
      action();
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);
}
