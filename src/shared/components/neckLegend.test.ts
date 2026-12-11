import { describe, expect, it } from 'vitest';
import { patternRows } from './neckLegend';

describe('patternRows', () => {
  it('names one pattern without a shared note', () => {
    const rows = patternRows([{ name: 'C shape', color: '#f00' }]);
    expect(rows.map((row) => row.name)).toEqual(['C shape']);
  });

  it('adds the shared note once two patterns are selected', () => {
    const rows = patternRows([
      { name: 'C shape', color: '#f00' },
      { name: 'A shape', color: '#0f0' },
    ]);
    expect(rows.map((row) => row.name)).toEqual(['C shape', 'A shape', 'Shared note']);
  });
});
