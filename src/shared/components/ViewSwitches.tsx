import ToolbarToggle from './ToolbarToggle';

/** Whole Neck: every occurrence of the selected patterns, or one near the anchor */
export function WholeNeckSwitch({
  checked,
  onToggle,
  nouns,
}: {
  checked: boolean;
  onToggle: () => void;
  /** What is selected, plural: "shapes", "modes", "inversions" */
  nouns: string;
}) {
  return (
    <ToolbarToggle
      label="Whole Neck"
      checked={checked}
      onToggle={onToggle}
      color="ink"
      ariaLabel={
        checked
          ? `Show the selected ${nouns} once, near the current position`
          : `Show the selected ${nouns} everywhere on the neck`
      }
    />
  );
}

/** All Notes: the note name on every fret */
export function AllNotesSwitch({ checked, onToggle }: { checked: boolean; onToggle: () => void }) {
  return (
    <ToolbarToggle
      label="All Notes"
      checked={checked}
      onToggle={onToggle}
      color="blue"
      ariaLabel={checked ? 'Hide note names on fretboard' : 'Show note names on fretboard'}
    />
  );
}
