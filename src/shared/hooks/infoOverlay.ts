import { useCallback, useId, useRef, useState } from 'react';
import { useDismiss } from './dismiss';

/**
 * Whether a page's info overlay is open, with the refs and id that tie its
 * button to it. Escape or a press outside the two closes it.
 */
export function useInfoOverlay() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((value) => !value), []);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  useDismiss(open, [buttonRef, overlayRef], close);
  const id = useId();
  return { open, toggle, buttonRef, overlayRef, id };
}
