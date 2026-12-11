import { describe, expect, it } from 'vitest';
import { initialSidebarCollapsed, NAV_GROUPS, titleForPage } from './navItems';
import { APP_PAGES } from './pages';

describe('NAV_GROUPS', () => {
  it('lists every page exactly once', () => {
    const pages = NAV_GROUPS.flatMap((group) => group.items.map((item) => item.page));
    expect([...pages].sort()).toEqual([...APP_PAGES].sort());
  });

  it('titles each page with its group and label', () => {
    expect(titleForPage('sevenths')).toEqual({ group: 'Voicings', label: '7ths' });
  });

  it('uses the page title over the sidebar label when one is set', () => {
    expect(titleForPage('fifths')).toEqual({ group: 'Theory', label: 'Circle of fifths' });
  });
});

describe('initialSidebarCollapsed', () => {
  it('follows the stored choice', () => {
    expect(initialSidebarCollapsed('true', 1920)).toBe(true);
    expect(initialSidebarCollapsed('false', 800)).toBe(false);
  });

  it('collapses below 1280px when nothing valid is stored', () => {
    expect(initialSidebarCollapsed(null, 1279)).toBe(true);
    expect(initialSidebarCollapsed(null, 1280)).toBe(false);
    expect(initialSidebarCollapsed('yes', 800)).toBe(true);
  });
});
