import { describe, expect, it } from 'vitest';
import { initialSidebarCollapsed, labelForPage, NAV_GROUPS } from './navItems';
import { APP_PAGES } from './pages';

describe('NAV_GROUPS', () => {
  it('lists every page exactly once', () => {
    const pages = NAV_GROUPS.flatMap((group) => group.items.map((item) => item.page));
    expect([...pages].sort()).toEqual([...APP_PAGES].sort());
  });

  it('gives each page a label for the mobile top bar', () => {
    expect(labelForPage('sevenths')).toBe('7ths');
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
