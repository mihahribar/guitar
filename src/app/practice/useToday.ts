import { useMemo, useSyncExternalStore } from 'react';
import { dateKey } from './dates';
import { dateOfKey } from './weekView';

const CHECK_INTERVAL_MS = 30_000;

/** A background tab stops its timers, so the date is also checked when it is shown again */
function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, CHECK_INTERVAL_MS);
  document.addEventListener('visibilitychange', onChange);
  window.addEventListener('pageshow', onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', onChange);
    window.removeEventListener('pageshow', onChange);
  };
}

/** Today's local date, which changes at midnight while the page is open */
export function useToday(): Date {
  const key = useSyncExternalStore(subscribe, () => dateKey(new Date()));
  return useMemo(() => dateOfKey(key), [key]);
}
