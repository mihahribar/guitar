import { describe, expect, it } from 'vitest';
import { patternRows } from './neckLegend';

describe('patternRows', () => {
  it('names a single pattern on its own row', () => {
    const rows = patternRows('Shapes', [{ name: 'C shape', color: '#f00' }]);
    expect(rows.map((row) => row.name)).toEqual(['C shape']);
  });

  it('puts several patterns on one row, then the shared note', () => {
    const rows = patternRows('Shapes', [
      { name: 'C shape', color: '#f00' },
      { name: 'A shape', color: '#0f0' },
      { name: 'G shape', color: '#00f' },
    ]);
    expect(rows.map((row) => row.name)).toEqual(['Shapes', 'Shared note']);
  });
});
