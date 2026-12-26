import { useEffect, useState } from 'react';
import type { Song } from '../types';
import { parseBar, type TabEvent } from '../utils/tab';

/** The tab by bar number, `null` when there is none, `undefined` while it loads */
export type LeadTab = ReadonlyMap<number, TabEvent[]> | null | undefined;

/**
 * The player's own copy of the tab, `songs/<id>.lead.json`. A tab is
 * someone's work, so git ignores that folder and only the dev server can serve it.
 * The public site has no such file and shows the study in its place.
 */
export function useLeadTab(song: Song): LeadTab {
  const [lead, setLead] = useState<LeadTab>(import.meta.env.DEV ? undefined : null);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    let current = true;
    fetch(`/songs/${song.id}.lead.json`)
      .then((response) => response.json())
      .then((bars: Record<string, string>) => {
        const parsed = Object.entries(bars).map(
          ([bar, source]) => [Number(bar), parseBar(source, song.meter)] as const
        );
        if (current) setLead(new Map(parsed));
      })
      .catch((error: unknown) => {
        console.warn('No lead tab, showing the study:', error);
        if (current) setLead(null);
      });
    return () => {
      current = false;
    };
  }, [song]);

  return lead;
}
