import { useEffect, useMemo, useState } from 'react';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { encodePlan } from './planUrl';
import { loadPlan, savePlan } from './storage';
import type { Plan } from './types';
import { offeredPlan, samePlan } from './weekView';

/** Marks a history entry whose address the page wrote itself */
const OWN_VISIT = 'ownPracticePlan';

/** The saved plan, and the plan of an opened link until the learner decides about it */
export function usePracticePlan() {
  const [saved, setSaved] = useState(loadPlan);
  const [offered, setOffered] = useState(() =>
    offeredPlan(window.location.search, saved, Boolean(window.history.state?.[OWN_VISIT]))
  );

  const [isStored, setIsStored] = useState(true);

  // Another tab may change the plan; an edit here must not bring the old one back
  useEffect(() => {
    // A plan that could not be stored exists only here
    if (!isStored) return;
    const reload = () => {
      const stored = loadPlan();
      setSaved(stored);
      // The question goes away when the stored plan is now the link's
      setOffered((plan) => plan && offeredPlan(encodePlan(plan).toString(), stored, false));
    };
    // Storage events do not reach a page kept for the back button
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) reload();
    };
    window.addEventListener('storage', reload);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('storage', reload);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [isStored]);

  return {
    saved,
    offered,
    /** False when the browser refused to store the last change */
    isStored,
    save: (plan: Plan) => {
      savePlan(plan);
      const stored = loadPlan();
      setIsStored(stored !== undefined && samePlan(stored, plan));
      setSaved(plan);
      setOffered(undefined);
    },
    /** Drops the link's plan */
    keepSaved: () => setOffered(undefined),
  };
}

/**
 * Keeps the saved plan in the address bar, for the Share button. Rendered only
 * once a link's plan is decided on, so the link stays as it was until then.
 */
export function PlanAddress({ plan }: { plan: Plan | undefined }) {
  useUrlSync(useMemo(() => (plan ? encodePlan(plan) : new URLSearchParams()), [plan]));
  useEffect(() => {
    window.history.replaceState({ ...window.history.state, [OWN_VISIT]: true }, '');
  }, []);
  return null;
}
