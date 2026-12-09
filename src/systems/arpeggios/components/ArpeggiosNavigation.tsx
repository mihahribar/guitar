import { memo } from 'react';
import Kbd from '@/shared/components/Kbd';
import RootSelect from '@/shared/components/RootSelect';
import { navButtonClass, segmentClass } from '@/shared/components/voicing/styles';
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

const shapeButtonClass =
  'relative w-11 h-11 rounded-md text-white text-sm font-bold transition-all duration-200 focus:ring-2 focus:ring-offset-2 focus:outline-none cursor-pointer';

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
  const isLastSelected = (shape: ChordType) => shapes.length === 1 && shapes[0] === shape;
  const chordName = arpeggioChordName(root, quality);
  const family = familyOf(quality);

  return (
    <div className="bg-white dark:bg-gray-900 mb-6">
      <div className="flex flex-col gap-6">
        {/* Root and type selection */}
        <div className="flex flex-wrap items-start justify-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <span className={labelClass}>Root</span>
            <RootSelect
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
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={onPrevious}
              className={navButtonClass}
              aria-label="Move selection down the neck"
              title="Move selection down the neck (←)"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            <div
              className="flex flex-wrap justify-center gap-1.5"
              role="group"
              aria-label="Shape selector"
            >
              {FULL_CAGED_SEQUENCE.map((shape, index) => {
                const isActive = shapes.includes(shape);
                return (
                  <button
                    key={shape}
                    onClick={(event) =>
                      event.shiftKey ? onSoloShape(shape) : onToggleShape(shape)
                    }
                    className={`${shapeButtonClass} ${
                      isActive
                        ? 'scale-110 shadow-lg focus:ring-white ring-2 ring-white ring-opacity-30'
                        : 'opacity-40 hover:opacity-75 focus:ring-gray-400'
                    } ${isLastSelected(shape) ? 'cursor-default' : ''}`}
                    style={{ backgroundColor: CAGED_SHAPE_DATA[shape].color }}
                    aria-pressed={isActive}
                    aria-label={`${chordName} arpeggio, ${shape} shape`}
                    title={`${shape} shape (${index + 1}, ⇧ for this shape only)`}
                  >
                    {shape}
                  </button>
                );
              })}

              <button
                onClick={onToggleAllShapes}
                className={`${shapeButtonClass} ${
                  allSelected
                    ? 'bg-indigo-600 dark:bg-indigo-500 scale-110 shadow-lg focus:ring-white ring-2 ring-white ring-opacity-30'
                    : 'bg-gray-400 dark:bg-gray-600 opacity-70 hover:opacity-100 focus:ring-gray-400'
                }`}
                aria-pressed={allSelected}
                aria-label={allSelected ? 'Show one shape only' : 'Show all shapes'}
                title={allSelected ? 'Show one shape only (0)' : 'Show all shapes (0)'}
              >
                All
              </button>
            </div>

            <button
              onClick={onNext}
              className={navButtonClass}
              aria-label="Move selection up the neck"
              title="Move selection up the neck (→)"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-4">
            <span>Tap shapes to stack them •</span>
            <Kbd>1-5</Kbd>
            <span>to toggle,</span>
            <Kbd>⇧1-5</Kbd>
            <span>for one •</span>
            <span>walk the neck with</span>
            <Kbd>←→</Kbd>
            <span>• change quality with</span>
            <Kbd>↑↓</Kbd>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(ArpeggiosNavigation);
