import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNavigation } from '../navigation/navigationContext';
import { NavigationProvider } from '../navigation/NavigationProvider';
import { createSession } from './session';
import { saveSession } from './storage';
import { playChime } from './chime';
import { usePracticeSession } from './practiceSessionContext';
import { PracticeSessionProvider } from './PracticeSessionProvider';
import SessionBar from './SessionBar';
import type { SessionStep } from './types';

vi.mock('./chime', () => ({ playChime: vi.fn(), unlockChime: vi.fn() }));

const step = (title: string, page: SessionStep['page'], search: string): SessionStep => ({
  kind: 'warmup',
  minutes: 1,
  title,
  instruction: `Play ${title}`,
  page,
  search,
});
const STEPS = [
  step('Slow', 'metronome', '?bpm=60'),
  step('Fast', 'metronome', '?bpm=90'),
  step('Shape', 'caged', '?key=G'),
];

let pageDraws = 0;

function Page() {
  const { currentPage, navigateTo } = useNavigation();
  const { start, goToStep, resume } = usePracticeSession();
  pageDraws++;
  return (
    <main tabIndex={-1}>
      <h1>{currentPage}</h1>
      <button onClick={() => start(STEPS, 0)}>Start</button>
      <button onClick={() => navigateTo('chords')}>Leave</button>
      <button
        onClick={() => {
          goToStep();
          resume();
        }}
      >
        Continue
      </button>
      <button onClick={() => navigateTo('metronome')}>Metronome</button>
    </main>
  );
}

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const url = () => window.location.pathname + window.location.search;

beforeEach(() => {
  localStorage.clear();
  vi.mocked(playChime).mockClear();
  vi.useFakeTimers({ now: new Date(2026, 5, 10, 12) });
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

const openApp = () =>
  render(
    <NavigationProvider>
      <PracticeSessionProvider>
        <SessionBar />
        <Page />
      </PracticeSessionProvider>
    </NavigationProvider>
  );

/** Opens `address` in a new tab, with a paused session stored on its first step */
function openStored(address: string) {
  saveSession(createSession(new Date(), 0, STEPS));
  window.history.replaceState(null, '', address);
  openApp();
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('SessionBar', () => {
  it('opens each step with its settings, moves focus to its title, and finishes', () => {
    openApp();
    press('Start');
    expect(url()).toBe('/metronome/?bpm=60');
    wait(500);
    press('Next');
    expect(url()).toBe('/metronome/?bpm=90');
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: '2 of 3 Fast' }));
    wait(500);
    press('Next');
    expect(url()).toBe('/caged/?key=G');
    wait(500);
    press('Finish');
    expect(url()).toBe('/practice/');
    expect(document.activeElement).toBe(screen.getByRole('main'));
    expect(screen.queryByRole('region', { name: 'Practice session' })).toBeNull();
  });

  it('chimes and announces the end once, and stays on the step', () => {
    openApp();
    press('Start');
    wait(59_000);
    expect(screen.getByRole('timer').textContent).toContain('0:01');
    expect(screen.getByRole('status').textContent).toBe('');
    wait(30_000);
    expect(screen.getByRole('status').textContent).toContain("Time's up");
    press('Next');
    press('Back');
    wait(5000);
    expect(playChime).toHaveBeenCalledTimes(1);
  });

  it('draws the page again only when the session is saved', () => {
    openApp();
    press('Start');
    const before = pageDraws;
    wait(4000);
    expect(screen.getByRole('timer').textContent).toContain('0:56');
    expect(pageDraws).toBe(before);
  });

  it('offers the way back from another page, with the settings', () => {
    openApp();
    press('Start');
    expect(screen.queryByRole('button', { name: 'Back to step' })).toBeNull();
    press('Leave');
    expect(url()).toBe('/chords/');
    press('Back to step');
    expect(url()).toBe('/metronome/?bpm=60');
  });

  it('asks before ending, keeps its keys from the page, and stays on the page', () => {
    const pageKey = vi.fn();
    window.addEventListener('keydown', pageKey);
    openApp();
    press('Start');
    press('End session');
    const keepGoing = screen.getByRole('button', { name: 'Keep going' });
    expect(document.activeElement).toBe(keepGoing);
    fireEvent.keyDown(keepGoing, { key: ' ' });
    expect(pageKey).not.toHaveBeenCalled();
    fireEvent.keyDown(keepGoing, { key: 'Escape' });
    press('End session');
    press('End');
    expect(document.activeElement).toBe(screen.getByRole('main'));
    expect(url()).toBe('/metronome/?bpm=60');
    expect(screen.queryByRole('region', { name: 'Practice session' })).toBeNull();
    window.removeEventListener('keydown', pageKey);
  });

  it('counts a double press on Next once, also before Finish', () => {
    openApp();
    press('Start');
    wait(500);
    press('Next');
    press('Next');
    expect(url()).toBe('/metronome/?bpm=90');
    wait(500);
    press('Next');
    press('Finish');
    expect(url()).toBe('/caged/?key=G');
    wait(500);
    press('Finish');
    expect(url()).toBe('/practice/');
  });

  it('opens the step on Resume in a new tab, on another page or its own', () => {
    openStored('/metronome/');
    expect(screen.getByRole('button', { name: 'Back to step' })).toBeTruthy();
    press('Resume');
    expect(url()).toBe('/metronome/?bpm=60');
    expect(screen.queryByRole('button', { name: 'Back to step' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
  });

  it('keeps changed settings on Resume after a reload', () => {
    openApp();
    press('Start');
    wait(5000);
    cleanup();
    window.history.replaceState(window.history.state, '', '/metronome/?bpm=72');
    openApp();
    expect(screen.queryByRole('button', { name: 'Back to step' })).toBeNull();
    press('Resume');
    expect(url()).toBe('/metronome/?bpm=72');
  });

  it("offers the way back when the step's page was opened from the page list", () => {
    openApp();
    press('Start');
    press('Leave');
    press('Metronome');
    expect(url()).toBe('/metronome/');
    press('Back to step');
    expect(url()).toBe('/metronome/?bpm=60');
  });

  it('does not leave a page the learner chose when they resume there', () => {
    openApp();
    press('Start');
    press('Pause');
    press('Leave');
    press('Resume');
    expect(url()).toBe('/chords/');
  });

  it('moves focus to the title when the time is up and Pause goes away', () => {
    openApp();
    press('Start');
    const pause = screen.getByRole('button', { name: 'Pause' });
    act(() => pause.focus());
    wait(30_000);
    expect(document.activeElement).toBe(pause);
    wait(30_000);
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: '1 of 3 Slow' }));
  });

  it('stays on another page on a later Resume, also after a reload', () => {
    openApp();
    press('Start');
    wait(5000);
    cleanup();
    openApp();
    press('Resume');
    press('Leave');
    press('Pause');
    press('Resume');
    expect(url()).toBe('/chords/');
  });

  it('opens the step once and runs when a page calls goToStep and then resume', () => {
    openStored('/practice/');
    const entries = window.history.length;
    press('Continue');
    expect(url()).toBe('/metronome/?bpm=60');
    expect(window.history.length).toBe(entries + 1);
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
    wait(3000);
    expect(screen.getByRole('timer').textContent).toContain('0:57');
  });
});
