import { memo } from 'react';
import PatternChips from '@/shared/components/PatternChips';
import Kbd from '@/shared/components/Kbd';
import PillSelect from '@/shared/components/PillSelect';
import { segmentClass } from '@/shared/components/voicing/styles';
import { CAGED_SHAPE_DATA, FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import type { ChordType } from '@/shared/types/core';
import { ROOT_OPTIONS } from '@/shared/utils/musicTheory';
import {
  ARPEGGIO_TYPES,
  ARPEGGIO_FAMILIES,
  ARPEGGIO_FAMILY_ORDER,
  familyOf,
  arpeggioChordName,
  type ArpeggioFamily,
  type ArpeggioType,
} from '../constants/types';

interface ArpeggiosNavigationProps {
  root: number;
  quality: ArpeggioType;
  shapes: ChordType[];
  onRootChange: (root: number) => void;
  onFamilyChange: (family: ArpeggioFamily) => void;
  onQualityChange: (quality: ArpeggioType) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleShape: (shape: ChordType) => void;
  onSoloShape: (shape: ChordType) => void;
  onToggleAllShapes: () => void;
}

const groupClass = 'flex flex-wrap justify-center bg-gray-200 dark:bg-gray-700 rounded-lg p-1';
const labelClass = 'text-xs text-gray-600 dark:text-gray-400';

function ArpeggiosNavigation({
  root,
  quality,
  shapes,
  onRootChange,
  onFamilyChange,
  onQualityChange,
  onPrevious,
  onNext,
  onToggleShape,
  onSoloShape,
  onToggleAllShapes,
}: ArpeggiosNavigationProps) {
  const allSelected = shapes.length === FULL_CAGED_SEQUENCE.length;
  const chordName = arpeggioChordName(root, quality);
  const family = familyOf(quality);

  return (
    <div className="bg-white dark:bg-gray-900 mb-6">
      <div className="flex flex-col gap-6">
        {/* Root and type selection */}
        <div className="flex flex-wrap items-start justify-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <span className={labelClass}>Root</span>
            <PillSelect
              value={root}
              options={ROOT_OPTIONS}
              onChange={onRootChange}
              ariaLabel="Select arpeggio root"
            />
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className={labelClass}>Chords</span>
            <div className={groupClass} role="group" aria-label="Triads or seventh chords">
              {ARPEGGIO_FAMILY_ORDER.map((option) => (
                <button
                  type="button"
                  key={option}
                  onClick={() => onFamilyChange(option)}
                  className={segmentClass(option === family, 'chords')}
                  aria-pressed={option === family}
                >
                  {ARPEGGIO_FAMILIES[option].label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className={labelClass}>Quality</span>
            <div className={groupClass} role="group" aria-label="Arpeggio quality">
              {ARPEGGIO_FAMILIES[family].types.map((id) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => onQualityChange(id)}
                  className={segmentClass(id === quality, 'quality')}
                  aria-pressed={id === quality}
                  aria-label={ARPEGGIO_TYPES[id].name}
                  title={`${ARPEGGIO_TYPES[id].name} (↑↓)`}
                >
                  {ARPEGGIO_TYPES[id].short}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Shape selection — any number of shapes can be shown at once */}
        <PatternChips
          ariaLabel="Shape selector"
          chips={FULL_CAGED_SEQUENCE.map((shape, index) => ({
            id: shape,
            label: shape,
            color: CAGED_SHAPE_DATA[shape].color,
            active: shapes.includes(shape),
            ariaLabel: `${chordName} arpeggio, ${shape} shape`,
            title: `${shape} shape (${index + 1}, ⇧ for this shape only)`,
          }))}
          onToggle={(index) => onToggleShape(FULL_CAGED_SEQUENCE[index])}
          onSolo={(index) => onSoloShape(FULL_CAGED_SEQUENCE[index])}
          all={{ active: allSelected, onToggle: onToggleAllShapes, noun: 'shape' }}
          onPrevious={onPrevious}
          onNext={onNext}
          chipSizeClass="w-11 h-11 text-sm"
        >
          <span>Tap shapes to stack them •</span>
          <Kbd>1-5</Kbd>
          <span>to toggle,</span>
          <Kbd>⇧1-5</Kbd>
          <span>for one •</span>
          <span>walk the neck with</span>
          <Kbd>←→</Kbd>
          <span>• change quality with</span>
          <Kbd>↑↓</Kbd>
        </PatternChips>
      </div>
    </div>
  );
}

export default memo(ArpeggiosNavigation);
