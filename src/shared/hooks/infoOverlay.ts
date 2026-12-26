import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { useDismiss } from './dismiss';

/** Space kept between an open overlay and the top of the window, in px */
const VIEWPORT_MARGIN = 8;

/**
 * Whether a page's info overlay is open, with the refs and id that tie its
 * button to it. Escape or a press outside the two closes it. The overlay opens
 * upwards, so it is capped at the room above its bottom edge and scrolls past it.
 * The page's scroll padding, set while a bar covers the top, is not free room.
 */
export function useInfoOverlay() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((value) => !value), []);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  useDismiss(open, [buttonRef, overlayRef], close);
  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    if (!open || !overlay) return;
    const covered = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const room = overlay.getBoundingClientRect().bottom - covered - VIEWPORT_MARGIN;
    overlay.style.maxHeight = `${room}px`;
  }, [open]);
  const id = useId();
  return { open, toggle, buttonRef, overlayRef, id };
}
