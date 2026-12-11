import { NameMark, NoteMark, type LegendRow } from './InfoDetails';

/** The row for a note name, shared by every page with All Notes */
export const NOTE_NAME_ROW: LegendRow = {
  key: 'name',
  mark: <NameMark />,
  name: 'Note name',
  text: 'on a fret the pattern does not use',
};

/**
 * The selected patterns' colours: one row for a single pattern, or one row of
 * colour chips for several, so the overlay keeps its height however many are
 * selected, then the split dot for notes they share. `heading` names them, as
 * in "Shapes".
 */
export function patternRows(
  heading: string,
  patterns: readonly { name: string; color: string }[]
): LegendRow[] {
  if (patterns.length === 1) {
    const [{ name, color }] = patterns;
    return [{ key: 'pattern', mark: <NoteMark colors={[color]} />, name }];
  }
  return [
    {
      key: 'patterns',
      mark: null,
      name: heading,
      text: (
        <span className="inline-flex flex-wrap gap-x-3 gap-y-1 align-top">
          {patterns.map(({ name, color }) => (
            <span key={name} className="inline-flex items-center gap-1">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              {name}
            </span>
          ))}
        </span>
      ),
    },
    {
      key: 'shared',
      mark: <NoteMark colors={patterns.slice(0, 2).map(({ color }) => color)} />,
      name: 'Shared note',
      text: 'one stripe per pattern',
    },
  ];
}
