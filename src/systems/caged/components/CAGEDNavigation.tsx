import { memo } from 'react';
import PatternChips from '@/shared/components/PatternChips';
import Kbd from '@/shared/components/Kbd';
import PillSelect from '@/shared/components/PillSelect';
import SegmentedSwitch, { type Segment } from '@/shared/components/SegmentedSwitch';
import { ROOT_OPTIONS } from '@/shared/utils/musicTheory';
import type { ChordQuality, CAGEDPosition } from '../types';
import { CAGED_SHAPES_BY_QUALITY } from '../constants';

const QUALITY_SEGMENTS: readonly Segment<ChordQuality>[] = [
  { value: 'major', label: 'Major', ariaLabel: 'Select major chord quality' },
  { value: 'minor', label: 'Minor', accent: 'minor', ariaLabel: 'Select minor chord quality' },
];

interface ConsolidatedNavigationProps {
  /** Pitch class of the chord root (0 = C … 11 = B) */
  root: number;
  chordQuality: ChordQuality;
  selectedPositions: number[];
  cagedSequence: readonly CAGEDPosition[];
  onRootChange: (root: number) => void;
  onChordQualityChange: (quality: ChordQuality) => void;
  onPreviousPosition: () => void;
  onNextPosition: () => void;
  onTogglePosition: (position: number) => void;
  onSoloPosition: (position: number) => void;
}

function CAGEDNavigation({
  root,
  chordQuality,
  selectedPositions,
  cagedSequence,
  onRootChange,
  onChordQualityChange,
  onPreviousPosition,
  onNextPosition,
  onTogglePosition,
  onSoloPosition,
}: ConsolidatedNavigationProps) {
  return (
    <div className="bg-white dark:bg-gray-900 mb-6">
      <div className="flex flex-col gap-6">
        {/* Root Chord and Quality Selection - Centered at top */}
        <div className="flex flex-col items-center">
          {/* Horizontal layout for chord and quality selectors */}
          <div className="flex items-center gap-6">
            {/* Root Chord Selector, coloured after the walk's first shape (the open form for C, A, G, E and D) */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-gray-600 dark:text-gray-400">Root</span>
              <PillSelect
                value={root}
                options={ROOT_OPTIONS}
                onChange={onRootChange}
                color={CAGED_SHAPES_BY_QUALITY[chordQuality][cagedSequence[0].shape].color}
                ariaLabel="Select root chord"
              />
            </div>

            <SegmentedSwitch
              label="Quality"
              ariaLabel="Chord quality"
              segments={QUALITY_SEGMENTS}
              value={chordQuality}
              onChange={onChordQualityChange}
              accent="quality"
            />
          </div>
        </div>

        {/* CAGED Position Selection — any number of positions can be shown at once */}
        <PatternChips
          ariaLabel="CAGED shape selector"
          chips={cagedSequence.map(({ shape, basePosition }, index) => ({
            id: `${shape}-${basePosition}`,
            label: shape,
            sublabel: String(basePosition),
            color: CAGED_SHAPES_BY_QUALITY[chordQuality][shape].color,
            active: selectedPositions.includes(index),
            ariaLabel: `${shape} shape at fret ${basePosition}, position ${index + 1} of ${cagedSequence.length}`,
            title: `${shape} shape — fret ${basePosition}${
              index < 9 ? ` (${index + 1}, ⇧ for this shape only)` : ''
            }`,
          }))}
          onToggle={onTogglePosition}
          onSolo={onSoloPosition}
          onPrevious={onPreviousPosition}
          onNext={onNextPosition}
          chipSizeClass="w-10 h-10 text-sm"
        >
          <span>Tap positions to stack them •</span>
          <Kbd>1-9</Kbd>
          <span>to toggle,</span>
          <Kbd>⇧1-9</Kbd>
          <span>for one • walk the neck with</span>
          <Kbd>←→</Kbd>
        </PatternChips>
      </div>
    </div>
  );
}

export default memo(CAGEDNavigation);
