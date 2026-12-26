import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NavigationProvider } from '../navigation/NavigationProvider';
import { buildPlan, setStepMinutes } from './plan';
import { encodePlan } from './planUrl';
import PracticePage from './PracticePage';
import { PracticeSessionProvider } from './PracticeSessionProvider';
import SessionBar from './SessionBar';
import { loadPlan, savePlan } from './storage';
import type { Goal, Plan } from './types';

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  localStorage.clear();
  // A Wednesday
  vi.useFakeTimers({ now: new Date(2026, 5, 10, 12) });
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

function open(search = '') {
  window.history.replaceState(null, '', `/practice/${search}`);
  render(
    <NavigationProvider>
      <PracticeSessionProvider>
        <SessionBar />
        <PracticePage />
      </PracticeSessionProvider>
    </NavigationProvider>
  );
}

const planFor = (goal: Goal) =>
  buildPlan({ type: 'open', goal, topics: ['chords'], weekdays: [0, 2], minutes: 15 });
const searchOf = (plan: Plan) => `?${encodePlan(plan)}`;
/** The browser shows a page it kept for the back button */
const restorePage = () =>
  fireEvent(window, Object.assign(new Event('pageshow'), { persisted: true }));
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('goes from the setup to a plan, and starts the routine it shows', () => {
  open();
  fireEvent.click(screen.getByRole('radio', { name: 'Shredder Expert' }));
  press('Next');
  fireEvent.click(screen.getByRole('radio', { name: 'Play solos' }));
  press('Next');
  expect(screen.getByRole<HTMLInputElement>('checkbox', { name: '3NPS' }).checked).toBe(true);
  press('Next');
  expect(document.activeElement).toBe(
    screen.getByRole('heading', { name: 'Which days do you want to practice?' })
  );
  press('Next');
  press('Create my plan');

  const today = within(screen.getByRole('region', { name: 'Today' }));
  expect(today.getByRole('heading', { name: 'Today, Wednesday' })).toBeTruthy();
  const [firstStep] = today.getAllByRole('listitem');
  press('Start practice');

  const title = screen
    .getByRole('heading', { name: /^1 of 5/ })
    .textContent!.replace('1 of 5 ', '');
  expect(firstStep.textContent).toContain(title);
  expect(window.location.pathname).toBe('/metronome/');
});

it('takes a newer plan when the page returns from the back cache, so an edit keeps it', () => {
  savePlan(planFor('songs'));
  open();
  savePlan(planFor('neck'));
  restorePage();
  wait(500);
  expect(window.location.search).toBe(searchOf(planFor('neck')));

  fireEvent.click(screen.getByRole('button', { name: /^Monday/ }));
  press('Change Monday');
  fireEvent.change(screen.getByRole('combobox', { name: 'Chords minutes on Monday' }), {
    target: { value: '20' },
  });
  expect(loadPlan()).toEqual(setStepMinutes(planFor('neck'), 0, 'chords', 20));
});

it('asks about a link again after the back cache only while it differs from the saved plan', () => {
  const link = searchOf(planFor('solos'));
  savePlan(planFor('songs'));
  open(link);
  savePlan(planFor('neck'));
  restorePage();
  wait(500);
  expect(screen.getByRole('button', { name: 'Keep my plan' })).toBeTruthy();
  expect(window.location.search).toBe(link);

  savePlan(planFor('solos'));
  restorePage();
  expect(screen.queryByRole('button', { name: 'Keep my plan' })).toBeNull();
});

it('continues a paused session with the clock running', () => {
  savePlan(planFor('songs'));
  open();
  press('Start practice');
  press('Pause');
  wait(10_000);
  expect(screen.getByRole('timer').textContent).toContain('3:00');
  press('Continue');
  wait(10_000);
  expect(screen.getByRole('timer').textContent).toContain('2:50');
});

it('returns focus to the heading of a link when the setup is cancelled', () => {
  open(searchOf(planFor('songs')));
  press('Set up my own');
  press('Cancel');
  expect(document.activeElement).toBe(
    screen.getByRole('heading', { name: 'This link has a practice plan' })
  );
});

it('says so when the browser cannot save the plan, and keeps showing it', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError');
  });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  open(searchOf(planFor('songs')));
  press('Use this plan');
  restorePage();
  expect(screen.getByText(/could not save your plan/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Start practice' })).toBeTruthy();
});
