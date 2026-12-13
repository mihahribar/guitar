import { act, render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HandednessContext } from '@/shared/hooks/handedness';
import { URL_WRITE_DELAY_MS } from '@/shared/hooks/useUrlSync';
import ArpeggiosPage from '@/systems/arpeggios/components/ArpeggiosPage';
import CAGEDVisualizer from '@/systems/caged/components/CAGEDVisualizer';
import IntervalsPage from '@/systems/intervals/components/IntervalsPage';
import NotesPage from '@/systems/notes/components/NotesPage';
import ProgressionsPage from '@/systems/progressions/components/ProgressionsPage';
import SeventhsPage from '@/systems/sevenths/components/SeventhsPage';
import ThreeNpsPage from '@/systems/three-nps/components/ThreeNpsPage';
import TriadsPage from '@/systems/triads/components/TriadsPage';

/**
 * Golden tables of what every neck page draws: each page is rendered from a
 * link and every string label and fret cell is written down, so a change to how
 * the neck is built shows up as a diff in `__golden__/`.
 */

/** One line per string label or fret cell that draws anything */
function describeNeck(container: HTMLElement): string {
  const grid = container.querySelector('table[role="grid"]');
  if (!grid) throw new Error('No fretboard rendered');
  const lines = [`grid: ${grid.getAttribute('aria-label')}`];
  grid.querySelectorAll('tbody tr').forEach((row, stringIndex) => {
    const label = row.querySelector('th');
    const badge = label?.querySelector('span[class*="rounded-full"]');
    if (badge && badge.getAttribute('aria-label'))
      lines.push(`s${stringIndex} open ${node(badge)}`);
    row.querySelectorAll('td').forEach((cell) => {
      const fret = cell.getAttribute('aria-label')?.replace(/.*fret /, '');
      const parts = [...cell.children]
        .filter((child) => child.getAttribute('aria-label'))
        .map(node);
      if (parts.length > 0) lines.push(`s${stringIndex} f${fret} ${parts.join(' + ')}`);
    });
  });
  return lines.join('\n');
}

/** An element's text, label, inline style and classes */
function node(element: Element): string {
  const fields = [
    `text=${JSON.stringify(element.textContent ?? '')}`,
    `aria=${JSON.stringify(element.getAttribute('aria-label'))}`,
    `style=${JSON.stringify(element.getAttribute('style') ?? '')}`,
    `class=${JSON.stringify(element.getAttribute('class') ?? '')}`,
  ];
  return `{${fields.join(' ')}}`;
}

interface Case {
  page: string;
  Component: ComponentType;
  query: string;
  leftHanded?: boolean;
}

const CASES: Case[] = [
  { page: 'caged', Component: CAGEDVisualizer, query: '' },
  {
    page: 'caged',
    Component: CAGEDVisualizer,
    query: 'key=G&pos=1,2&penta=1&blues=1&scale=mixolydian',
  },
  {
    page: 'caged',
    Component: CAGEDVisualizer,
    query: 'key=A&q=minor&pos=0,3&penta=1&blues=1&notes=1',
  },
  { page: 'caged', Component: CAGEDVisualizer, query: 'key=E&q=minor&pos=all&scale=dorian' },
  { page: 'caged', Component: CAGEDVisualizer, query: 'key=D&pos=all&penta=1&blues=1' },
  { page: 'caged', Component: CAGEDVisualizer, query: 'key=C&pos=0,1', leftHanded: true },
  { page: '3nps', Component: ThreeNpsPage, query: '' },
  { page: '3nps', Component: ThreeNpsPage, query: 'key=G&modes=dorian,lydian&pair=4&at=5' },
  { page: '3nps', Component: ThreeNpsPage, query: 'key=F&modes=ionian,aeolian&strings=all' },
  { page: '3nps', Component: ThreeNpsPage, query: 'key=Bb&modes=phrygian&neck=1&notes=1' },
  { page: 'triads', Component: TriadsPage, query: '' },
  { page: 'triads', Component: TriadsPage, query: 'key=E&q=minor&inv=0,1,2&neck=1' },
  { page: 'triads', Component: TriadsPage, query: 'key=A&q=diminished&inv=1,2&at=7&notes=1' },
  { page: 'sevenths', Component: SeventhsPage, query: '' },
  { page: 'sevenths', Component: SeventhsPage, query: 'key=F&q=dom7&inv=0,2,3&sets=adgb,dgbe' },
  { page: 'sevenths', Component: SeventhsPage, query: 'key=D&q=min7&neck=1' },
  { page: 'arpeggios', Component: ArpeggiosPage, query: '' },
  { page: 'arpeggios', Component: ArpeggiosPage, query: 'key=A&type=min7&shapes=c,g,e&at=5' },
  { page: 'arpeggios', Component: ArpeggiosPage, query: 'key=Eb&type=dom7&shapes=a,d&neck=1' },
  { page: 'progressions', Component: ProgressionsPage, query: '' },
  {
    page: 'progressions',
    Component: ProgressionsPage,
    query: 'key=A&q=minor&chords=7&prog=1-4-5&notes=1',
  },
  {
    page: 'progressions',
    Component: ProgressionsPage,
    query: 'key=E&chords=full&prog=1-6-4-5',
  },
  { page: 'notes', Component: NotesPage, query: '' },
  { page: 'notes', Component: NotesPage, query: 'key=F%23&notes=1' },
  { page: 'intervals', Component: IntervalsPage, query: '' },
  { page: 'intervals', Component: IntervalsPage, query: 'str=3&at=5&ints=3,5,7&q=minor&notes=1' },
  { page: 'intervals', Component: IntervalsPage, query: 'str=6&at=8&ints=2,8', leftHanded: true },
];

describe('neck golden tables', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each(CASES)('$page ?$query', async ({ page, Component, query, leftHanded }) => {
    window.history.replaceState(null, '', `/${page}/${query ? `?${query}` : ''}`);
    const { container } = render(
      <HandednessContext.Provider value={{ leftHanded: !!leftHanded, toggleHandedness: () => {} }}>
        <Component />
      </HandednessContext.Provider>
    );
    // Let the page write its link, which leaves out any param it did not recognise
    act(() => vi.advanceTimersByTime(URL_WRITE_DELAY_MS));
    const name = `${page}${query ? `-${query.replace(/[^a-z0-9]+/gi, '_')}` : '-default'}${
      leftHanded ? '-left' : ''
    }`;
    const table = `link: ${window.location.search}\n${describeNeck(container)}\n`;
    await expect(table).toMatchFileSnapshot(`__golden__/${name}.txt`);
  });
});
