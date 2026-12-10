import type { ReactNode } from 'react';
import { segmentClass, type SegmentAccent } from './voicing/styles';

export interface Segment<V> {
  value: V;
  label: ReactNode;
  /** Fill when selected, in place of the switch's own, e.g. purple for minor */
  accent?: SegmentAccent;
  ariaLabel?: string;
  title?: string;
}

interface SegmentedSwitchProps<V> {
  /** Caption above the switch; leave it out when the caller draws its own */
  label?: string;
  ariaLabel: string;
  segments: readonly Segment<V>[];
  value: V;
  onChange: (value: V) => void;
  accent: SegmentAccent;
}

/**
 * A row of buttons of which exactly one is selected, such as Major or Minor,
 * with its caption above it.
 */
export default function SegmentedSwitch<V extends string | number>({
  label,
  ariaLabel,
  segments,
  value,
  onChange,
  accent,
}: SegmentedSwitchProps<V>) {
  const group = (
    <div
      className="flex flex-wrap justify-center bg-gray-200 dark:bg-gray-700 rounded-lg p-1"
      role="group"
      aria-label={ariaLabel}
    >
      {segments.map((segment) => (
        <button
          type="button"
          key={segment.value}
          onClick={() => onChange(segment.value)}
          className={segmentClass(segment.value === value, segment.accent ?? accent)}
          aria-pressed={segment.value === value}
          aria-label={segment.ariaLabel}
          title={segment.title}
        >
          {segment.label}
        </button>
      ))}
    </div>
  );

  if (label === undefined) return group;
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs text-gray-600 dark:text-gray-400">{label}</span>
      {group}
    </div>
  );
}
