import { NameMark, NoteMark, type LegendRow } from './InfoDetails';

/** The row for a note name, shared by every page with All Notes */
export const NOTE_NAME_ROW: LegendRow = {
  key: 'name',
  mark: <NameMark />,
  name: 'Note name',
  text: 'on a fret the pattern does not use',
};

/** One row per selected pattern in its colour, then the split dot when patterns share notes */
export function patternRows(patterns: readonly { name: string; color: string }[]): LegendRow[] {
  const rows: LegendRow[] = patterns.map(({ name, color }) => ({
    key: `pattern-${name}`,
    mark: <NoteMark colors={[color]} />,
    name,
  }));
  if (patterns.length > 1) {
    rows.push({
      key: 'shared',
      mark: <NoteMark colors={patterns.slice(0, 2).map(({ color }) => color)} />,
      name: 'Shared note',
      text: 'one stripe per pattern that has it',
    });
  }
  return rows;
}
