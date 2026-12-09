interface SelectionLegendProps {
  items: readonly { key: string | number; color: string; label: string }[];
  /** Name of the list for screen readers, e.g. "Selected mode colours" */
  ariaLabel: string;
  /** What the items are, plural, as in "notes shared by the selected shapes" */
  nouns: string;
}

/**
 * The colour of each selected pattern, under the fretboard. Shown only when
 * more than one is selected, since only then do notes split their colour.
 */
export default function SelectionLegend({ items, ariaLabel, nouns }: SelectionLegendProps) {
  if (items.length < 2) return null;
  return (
    <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs" aria-label={ariaLabel}>
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-1.5">
            <span
              className="inline-block w-3 h-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.label}
          </li>
        ))}
      </ul>
      <p className="text-xs mt-1">Split colours: notes shared by the selected {nouns}</p>
    </div>
  );
}
