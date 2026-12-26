import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { useNavigation } from './navigationContext';
import { NavigationProvider } from './NavigationProvider';

/** Reads its settings once on mount, as every page does */
function Page() {
  const [search] = useState(() => window.location.search);
  return <output>{search}</output>;
}

function Shell() {
  const { currentPage, visit, navigateTo } = useNavigation();
  return (
    <>
      <button onClick={() => navigateTo('metronome', '?bpm=60')}>60</button>
      <button onClick={() => navigateTo('metronome', '?bpm=90')}>90</button>
      <button onClick={() => navigateTo('metronome', '')}>defaults</button>
      <button onClick={() => navigateTo('metronome')}>sidebar</button>
      <h1>{currentPage}</h1>
      <Page key={visit} />
    </>
  );
}

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const shown = () => screen.getByRole('status').textContent;

/** jsdom moves through history later, in its own task */
const goBack = (move: () => void) =>
  act(
    () =>
      new Promise<void>((done) => {
        window.addEventListener('popstate', () => done(), { once: true });
        move();
      })
  );

const renderShell = () =>
  render(
    <NavigationProvider>
      <Shell />
    </NavigationProvider>
  );

describe('NavigationProvider', () => {
  it('loads the open page again when it gets settings', () => {
    renderShell();
    press('60');
    expect(screen.getByRole('heading').textContent).toContain('metronome');
    expect(shown()).toBe('?bpm=60');
    press('90');
    expect(shown()).toBe('?bpm=90');
    press('defaults');
    expect(shown()).toBe('');
    expect(window.location.search).toBe('');
  });

  it('does nothing for the open page without settings', () => {
    renderShell();
    press('60');
    const entries = window.history.length;
    const page = screen.getByRole('status');
    press('sidebar');
    expect(window.history.length).toBe(entries);
    expect(window.location.search).toBe('?bpm=60');
    expect(screen.getByRole('status')).toBe(page);
  });

  it('shows the right settings on back and forward within one page', async () => {
    renderShell();
    press('60');
    press('90');
    await goBack(() => window.history.back());
    expect(shown()).toBe('?bpm=60');
    await goBack(() => window.history.forward());
    expect(shown()).toBe('?bpm=90');
  });
});
