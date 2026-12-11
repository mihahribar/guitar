/**
 * Rhythm Grid Component
 *
 * One panel per beat of the bar: a single row up to four beats on wider
 * screens, two rows past that, and two columns on phones.
 * Manages which panel is currently active based on beat.
 */

import React from 'react';
import type { RhythmPattern, PanelIndex, BeatIndex } from '../types';
import { RhythmPanel } from './RhythmPanel';

interface RhythmGridProps {
  /** Patterns for each panel */
  panels: RhythmPattern[];
  /** Current active beat, from 0, or null */
  currentBeat: BeatIndex | null;
  /** Panels random change swapped that have not been played yet */
  changedPanels: PanelIndex[];
  /** Tempo, so changed panels flash once per beat */
  bpm: number;
  /** Callback when a panel is clicked for pattern selection */
  onPanelClick: (panelIndex: PanelIndex) => void;
}

/** Columns on wider screens: one row up to four beats, then two even-ish rows */
const columnsFor = (beatCount: number) => (beatCount <= 4 ? beatCount : Math.ceil(beatCount / 2));

/**
 * Grid of rhythm panels, one per beat
 */
export const RhythmGrid: React.FC<RhythmGridProps> = ({
  panels,
  currentBeat,
  changedPanels,
  bpm,
  onPanelClick,
}) => {
  const columns = columnsFor(panels.length);
  return (
    <div
      className="
        grid gap-3 w-full mx-auto
        grid-cols-[repeat(var(--phone-columns),minmax(0,1fr))]
        sm:grid-cols-[repeat(var(--columns),minmax(0,1fr))]
      "
      style={
        {
          '--beat': `${60 / bpm}s`,
          '--columns': columns,
          // Three fit across a phone; past that two columns keep the notes readable
          '--phone-columns': panels.length === 3 ? 3 : 2,
          // Panels stay the size of a four-beat row, so a short bar does not balloon
          maxWidth: `${columns * 10.5}rem`,
        } as React.CSSProperties
      }
      role="group"
      aria-label={`Rhythm pattern grid - ${panels.length} beats`}
    >
      {panels.map((pattern, index) => (
        <RhythmPanel
          key={index}
          pattern={pattern}
          isActive={currentBeat === index}
          isChanged={changedPanels.includes(index)}
          panelIndex={index}
          onSelectPattern={() => onPanelClick(index)}
        />
      ))}
    </div>
  );
};
