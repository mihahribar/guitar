import { useEffect, useRef } from 'react';

/**
 * For a view's heading. `takesFocus` says the learner came by a button that is
 * now gone, so focus moves to the heading and the view starts at its top.
 */
export function useArrivalFocus(takesFocus: boolean) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!takesFocus) return;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [takesFocus]);
  return headingRef;
}
