import { useEffect, useState } from 'react';

/** Whole seconds since `since`, ticking while `running` and stopping at `limit` */
export function useSeconds(since: number | null, running: boolean, limit = Infinity): number {
  const [now, setNow] = useState(() => Date.now());
  const seconds = since === null ? 0 : Math.max(0, Math.floor((now - since) / 1000));
  const ticking = running && seconds < limit;
  useEffect(() => {
    if (!ticking) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [ticking]);
  return Math.min(seconds, limit);
}

export function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
