import { useEffect } from 'react';
import { FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import type { ChordType } from '@/shared/types/core';

interface UseArpeggiosKeyboardProps {
  onNext: () => void;
  onPrevious: () => void;
  onQualityNext: () => void;
  onQualityPrevious: () => void;
  onToggleShape: (shape: ChordType) => void;
  onSoloShape: (shape: ChordType) => void;
  onToggleAllShapes: () => void;
  onToggleWholeNeck: () => void;
  onToggleShowAllNotes: () => void;
}

/** Physical number-row keys, so the shortcuts survive Shift turning "1" into "!" */
const SHAPE_KEY_CODES = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'];

function shapeFromKey(event: KeyboardEvent): ChordType | undefined {
  const codeIndex = SHAPE_KEY_CODES.indexOf(event.code);
  if (codeIndex >= 0) return FULL_CAGED_SEQUENCE[codeIndex];
  const digit = Number(event.key);
  return digit >= 1 && digit <= SHAPE_KEY_CODES.length ? FULL_CAGED_SEQUENCE[digit - 1] : undefined;
}

/**
 * Keyboard shortcuts for the arpeggios page
 *
 * @keyboardShortcuts
 * - Arrow Left/Right: walk the whole selection down/up the neck
 * - Arrow Up/Down: previous/next arpeggio type (maj7 … °7)
 * - 1-5: add or remove a shape (C A G E D); Shift+1-5 shows that shape on its own
 * - 0: select every shape, or collapse back to the leading one
 * - Space: toggle whole neck
 * - N: toggle note names on the whole fretboard
 */
export function useArpeggiosKeyboard({
  onNext,
  onPrevious,
  onQualityNext,
  onQualityPrevious,
  onToggleShape,
  onSoloShape,
  onToggleAllShapes,
  onToggleWholeNeck,
  onToggleShowAllNotes,
}: UseArpeggiosKeyboardProps) {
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

      const shape = shapeFromKey(event);
      if (shape !== undefined) {
        event.preventDefault();
        if (event.shiftKey) {
          onSoloShape(shape);
        } else {
          onToggleShape(shape);
        }
        return;
      }

      if (event.code === 'Digit0' || event.key === '0') {
        event.preventDefault();
        onToggleAllShapes();
        return;
      }

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          onPrevious();
          break;
        case 'ArrowRight':
          event.preventDefault();
          onNext();
          break;
        case 'ArrowUp':
          event.preventDefault();
          onQualityPrevious();
          break;
        case 'ArrowDown':
          event.preventDefault();
          onQualityNext();
          break;
        case ' ':
          event.preventDefault();
          onToggleWholeNeck();
          break;
        case 'n':
        case 'N':
          event.preventDefault();
          onToggleShowAllNotes();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [
    onNext,
    onPrevious,
    onQualityNext,
    onQualityPrevious,
    onToggleShape,
    onSoloShape,
    onToggleAllShapes,
    onToggleWholeNeck,
    onToggleShowAllNotes,
  ]);
}
