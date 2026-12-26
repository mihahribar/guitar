import { useState } from 'react';
import PlanView from './components/PlanView';
import Setup from './components/Setup';
import SharedPlan from './components/SharedPlan';
import type { Plan } from './types';
import { PlanAddress, usePracticePlan } from './usePracticePlan';

/**
 * My practice: the setup questions until there is a plan, then the plan. A link
 * that carries another plan shows it first and asks.
 */
export default function PracticePage() {
  const { saved, offered, isStored, save, keepSaved } = usePracticePlan();
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [hasActed, setHasActed] = useState(false);

  const adopt = (plan: Plan) => {
    save(plan);
    setIsSettingUp(false);
    setHasActed(true);
  };
  const showSetup = (shown: boolean) => {
    setIsSettingUp(shown);
    setHasActed(true);
  };

  let view;
  if (isSettingUp || (!offered && !saved)) {
    const canCancel = Boolean(offered || saved);
    view = (
      <Setup
        plan={saved}
        onCreate={adopt}
        onCancel={canCancel ? () => showSetup(false) : undefined}
      />
    );
  } else if (offered) {
    view = (
      <SharedPlan
        plan={offered}
        hasOwnPlan={saved !== undefined}
        takesFocus={hasActed}
        onUse={() => adopt(offered)}
        onDecline={() => {
          if (saved) keepSaved();
          else setIsSettingUp(true);
          setHasActed(true);
        }}
      />
    );
  } else if (saved) {
    view = (
      <PlanView
        plan={saved}
        isStored={isStored}
        takesFocus={hasActed}
        onChange={save}
        onChangeSetup={() => showSetup(true)}
      />
    );
  }

  return (
    <div className="px-4 py-8 sm:p-8">
      {!offered && <PlanAddress plan={saved} />}
      {view}
    </div>
  );
}
