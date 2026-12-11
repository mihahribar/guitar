import type { ReactNode } from 'react';
import {
  fieldClass,
  fieldLabelClass,
  segmentClass,
  segmentTrackClass,
  wideFieldClass,
} from './voicing/styles';

export interface Segment<V> {
  value: V;
  label: ReactNode;
  ariaLabel?: string;
  title?: string;
}

interface SegmentedSwitchProps<V> {
  /** Caption above the switch; leave it out when the caller draws its own */
  label?: string;
  /** Take a whole row of the field grid on a phone */
  wide?: boolean;
  ariaLabel: string;
  segments: readonly Segment<V>[];
  value: V;
  onChange: (value: V) => void;
}

/**
 * A row of buttons of which exactly one is selected, such as Major or Minor,
 * with its caption above it.
 */
export default function SegmentedSwitch<V extends string | number>({
  label,
  wide = false,
  ariaLabel,
  segments,
  value,
  onChange,
}: SegmentedSwitchProps<V>) {
  const group = (
    <div
      className={`${segmentTrackClass} flex-wrap justify-center`}
      role="group"
      aria-label={ariaLabel}
    >
      {segments.map((segment) => (
        <button
          type="button"
          key={segment.value}
          onClick={() => onChange(segment.value)}
          className={segmentClass(segment.value === value)}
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
    <div className={wide ? wideFieldClass : fieldClass}>
      <span className={fieldLabelClass}>{label}</span>
      {group}
    </div>
  );
}
