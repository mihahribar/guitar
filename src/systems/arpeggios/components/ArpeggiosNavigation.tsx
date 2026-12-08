import { memo } from 'react';
import Kbd from '@/shared/components/Kbd';
import { CAGED_SHAPE_DATA, FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import type { ChordType } from '@/shared/types/core';
import { ROOT_OPTIONS } from '@/shared/utils/musicTheory';
import {
  ARPEGGIO_TYPES,
  ARPEGGIO_TYPE_GROUPS,
  arpeggioChordName,
  type ArpeggioType,
} from '../constants/types';

interface ArpeggiosNavigationProps {
  root: number;
  quality: ArpeggioType;
  shapes: ChordType[];
  onRootChange: (root: number) => void;
  onQualityChange: (quality: ArpeggioType) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleShape: (shape: ChordType) => void;
  onSoloShape: (shape: ChordType) => void;
  onToggleAllShapes: () => void;
}

const navButtonClass =
  'p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-300 transition-colors focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-500 focus:outline-none cursor-pointer';

const shapeButtonClass =
  'relative w-11 h-11 rounded-md text-white text-sm font-bold transition-all duration-200 focus:ring-2 focus:ring-offset-2 focus:outline-none cursor-pointer';

function ArpeggiosNavigation({
  root,
  quality,
  shapes,
  onRootChange,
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

  return (
    <div className="bg-white dark:bg-gray-900 mb-6">
      <div className="flex flex-col gap-6">
        {/* Root and type selection */}
        <div className="flex flex-wrap items-start justify-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-gray-600 dark:text-gray-400">Root</span>
            <div className="relative">
              <select
                value={root}
                onChange={(e) => onRootChange(Number(e.target.value))}
                className="appearance-none rounded-lg px-4 py-2 pr-8 text-white font-medium focus:ring-2 focus:ring-white focus:ring-opacity-50 focus:outline-none cursor-pointer border-none shadow-md transition-all duration-200"
                style={{ backgroundColor: CAGED_SHAPE_DATA.E.color }}
                aria-label="Select arpeggio root"
              >
                {ROOT_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value} className="bg-gray-800 text-white">
                    {label}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <svg
                  className="w-4 h-4 text-white text-opacity-80"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-gray-600 dark:text-gray-400">Type</span>
            <div className="flex flex-wrap justify-center gap-2">
              {ARPEGGIO_TYPE_GROUPS.map(({ label, types }) => (
                <div
                  key={label}
                  className="flex flex-wrap justify-center bg-gray-200 dark:bg-gray-700 rounded-lg p-1"
                  role="group"
                  aria-label={`${label} arpeggio types`}
                >
                  {types.map((id) => (
                    <button
                      key={id}
                      onClick={() => onQualityChange(id)}
                      className={`px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-200 dark:focus:ring-offset-gray-700 ${
                        id === quality
                          ? 'bg-blue-600 text-white shadow-sm focus:ring-blue-500'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 focus:ring-gray-400'
                      }`}
                      aria-pressed={id === quality}
                      aria-label={ARPEGGIO_TYPES[id].name}
                      title={`${ARPEGGIO_TYPES[id].name} (↑↓)`}
                    >
                      {ARPEGGIO_TYPES[id].short}
                    </button>
                  ))}
                </div>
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
            <span>• change type with</span>
            <Kbd>↑↓</Kbd>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(ArpeggiosNavigation);
