import { useCallback, useEffect, useRef, useState } from 'react';
import PillSelect from '@/shared/components/PillSelect';
import {
  fieldClass,
  fieldLabelClass,
  progressionActiveClass,
} from '@/shared/components/voicing/styles';
import type { ProgressionActions } from '../hooks/useProgressionState';
import { chordInKey, DEGREES, PRESETS, type KeyChord } from '../utils/harmony';
import { MAX_CHORDS, type ProgressionState } from '../utils/progressionState';

interface EditorProps {
  state: ProgressionState;
  actions: ProgressionActions;
  chords: readonly KeyChord[];
}

const focusClass = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

const idleChipClass =
  'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300';

const tileClass = `flex flex-col items-center rounded-md px-2 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default ${focusClass}`;

/** The Edit button, in the pill style of the Key select; inked while editing */
const editButtonClass = `inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-medium ring-1 ring-inset transition-colors cursor-pointer ${focusClass}`;
const editIdleClass =
  'bg-white text-gray-900 ring-gray-900/15 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-100 dark:ring-white/10 dark:hover:bg-gray-700';
const editOnClass =
  'bg-gray-900 text-white ring-gray-900 dark:bg-gray-100 dark:text-gray-900 dark:ring-gray-100';

/** Under the row and over the neck: full width on a phone, centred under the row above */
const overlayClass =
  'absolute inset-x-0 top-full z-30 mt-3 rounded-xl bg-white p-3 shadow-2xl ring-1 ring-gray-900/10 sm:inset-x-auto sm:left-1/2 sm:w-[38rem] sm:max-w-[calc(100vw-2rem)] sm:-translate-x-1/2 dark:bg-gray-900 dark:ring-white/10';

const CUSTOM = 'custom';

/** The presets as a captioned menu, reading "Custom" once the chords match none */
function PresetField({ state, actions }: Omit<EditorProps, 'chords'>) {
  const id = state.degrees.join('-');
  const preset = PRESETS[state.mode].find((p) => p.degrees.join('-') === id);
  const options = [
    ...(preset ? [] : [{ value: CUSTOM, label: 'Custom' }]),
    ...PRESETS[state.mode].map((p) => ({ value: p.degrees.join('-'), label: p.label })),
  ];
  return (
    <div className={fieldClass}>
      <span className={fieldLabelClass}>Progression</span>
      <PillSelect
        value={preset ? id : CUSTOM}
        options={options}
        onChange={(value) => {
          const next = PRESETS[state.mode].find((p) => p.degrees.join('-') === value);
          if (next) actions.setProgression(next.degrees);
        }}
        ariaLabel="Common progressions"
      />
    </div>
  );
}

function ChordFace({ chord, active }: { chord: KeyChord; active: boolean }) {
  return (
    <>
      <span className="font-medium">{chord.name}</span>
      <span
        className={`text-xs ${active ? 'text-gray-300 dark:text-gray-600' : 'text-gray-500 dark:text-gray-400'}`}
      >
        {chord.numeral}
      </span>
    </>
  );
}

function GripIcon() {
  return (
    <svg className="h-4 w-2.5" viewBox="0 0 6 14" fill="currentColor" aria-hidden="true">
      {[2, 7, 12].flatMap((y) => [
        <circle key={`a${y}`} cx="1.5" cy={y} r="1" />,
        <circle key={`b${y}`} cx="4.5" cy={y} r="1" />,
      ])}
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      className="h-3 w-3"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M3 3l6 6M9 3l-6 6" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 2.5l2.5 2.5L6 12.5 3 13l.5-3z" />
    </svg>
  );
}

/**
 * Dragging a grip over chips marked `data-chip-index`: passing over another
 * chip moves the dragged one there at once, so the list shows the new order
 * while the finger is still down.
 */
function useChipDrag(onMove: (from: number, to: number) => void) {
  const from = useRef<number | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);

  const end = () => {
    from.current = null;
    setDragging(null);
  };

  const bind = (index: number) => ({
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      from.current = index;
      setDragging(index);
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      if (from.current === null) return;
      const over = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest('[data-chip-index]');
      if (!over) return;
      const to = Number(over.getAttribute('data-chip-index'));
      if (to !== from.current) {
        onMove(from.current, to);
        from.current = to;
        setDragging(to);
      }
    },
    onPointerUp: end,
    onPointerCancel: end,
  });

  return { dragging, bind };
}

/** Calls `close` on Escape or on a press outside `ref` while `open` */
function useDismiss(open: boolean, ref: React.RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, ref, close]);
}

/** The chips: plain to step through, or with a grip and an × each while editing */
function Chips({ state, actions, chords, editing }: EditorProps & { editing: boolean }) {
  const { dragging, bind } = useChipDrag(actions.moveChord);

  // Arrows on a focused grip move its chord, not the chord on the neck
  const gripKeys = (index: number) => (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    const to = index + (event.key === 'ArrowLeft' ? -1 : 1);
    if (to >= 0 && to < chords.length) actions.moveChord(index, to);
  };

  if (chords.length === 0) {
    return (
      <p className="flex h-10 items-center text-sm text-gray-500 dark:text-gray-400">
        No chords yet
      </p>
    );
  }

  return (
    <ol className="flex flex-wrap items-end gap-1.5 sm:justify-center" aria-label="Progression">
      {chords.map((chord, index) => {
        const active = index === state.step;
        if (!editing) {
          return (
            <li key={index}>
              <button
                type="button"
                onClick={() => actions.goToChord(index)}
                className={`flex min-w-14 flex-col items-center rounded-md px-3 py-1.5 transition-colors cursor-pointer ${focusClass} ${active ? progressionActiveClass : idleChipClass}`}
                aria-current={active ? 'step' : undefined}
                aria-label={`Chord ${index + 1}: ${chord.name}, ${chord.numeral}`}
              >
                <ChordFace chord={chord} active={active} />
              </button>
            </li>
          );
        }
        return (
          <li
            key={index}
            data-chip-index={index}
            className={`flex items-stretch rounded-md select-none transition-shadow ${
              active
                ? progressionActiveClass
                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
            } ${dragging === index ? 'relative z-10 scale-105 shadow-lg ring-2 ring-blue-500' : ''}`}
          >
            <button
              type="button"
              {...bind(index)}
              onKeyDown={gripKeys(index)}
              className={`flex touch-none items-center rounded-l-md pl-1.5 pr-1 opacity-50 hover:opacity-100 ${dragging === index ? 'cursor-grabbing' : 'cursor-grab'} ${focusClass}`}
              aria-label={`Move ${chord.name}, chord ${index + 1}, with the arrow keys`}
              title="Drag to reorder"
            >
              <GripIcon />
            </button>
            <button
              type="button"
              onClick={() => actions.goToChord(index)}
              className={`flex min-w-10 flex-col items-center py-1.5 cursor-pointer ${focusClass}`}
              aria-current={active ? 'step' : undefined}
              aria-label={`Show ${chord.name}, ${chord.numeral}`}
            >
              <ChordFace chord={chord} active={active} />
            </button>
            <button
              type="button"
              onClick={() => actions.removeAt(index)}
              className={`flex items-center rounded-r-md pl-1 pr-1.5 opacity-50 hover:opacity-100 hover:text-red-500 cursor-pointer ${focusClass}`}
              aria-label={`Remove ${chord.name}`}
              title="Remove"
            >
              <XIcon />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** The seven chords of the key, the count and Clear all; tapping a chord adds it */
function AddChords({ state, actions }: Omit<EditorProps, 'chords'>) {
  const count = state.degrees.length;
  const full = count >= MAX_CHORDS;
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-xs text-gray-600 dark:text-gray-400">Tap chords to add them</span>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="tabular-nums">
            {count} of {MAX_CHORDS}
          </span>
          <button
            type="button"
            onClick={actions.clear}
            disabled={count === 0}
            className="hover:text-red-600 disabled:opacity-40 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      </div>
      <div
        className="grid grid-cols-4 gap-1.5 sm:grid-cols-7"
        role="group"
        aria-label="Add a chord"
      >
        {DEGREES.map((degree) => {
          const chord = chordInKey(state.key, state.mode, degree, state.family);
          return (
            <button
              key={degree}
              type="button"
              onClick={() => actions.appendDegree(degree)}
              disabled={full}
              className={tileClass}
              aria-label={`Add ${chord.name}, ${chord.numeral}`}
            >
              <span className="text-sm font-medium">{chord.name}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">{chord.numeral}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/**
 * The progression in one row: the preset menu, the chords, and Edit. Edit puts
 * a grip and an × on each chord and opens the chords of the key over the neck,
 * until Done, Escape or a press outside the row.
 */
export default function ProgressionEditor({ state, actions, chords }: EditorProps) {
  const [editing, setEditing] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setEditing(false), []);
  useDismiss(editing, row, close);

  return (
    <div ref={row} className="relative mt-6 mb-6 sm:flex sm:justify-center">
      <div className="flex flex-wrap items-end gap-3 sm:justify-center">
        <PresetField state={state} actions={actions} />
        <Chips state={state} actions={actions} chords={chords} editing={editing} />
        <button
          type="button"
          onClick={() => setEditing((on) => !on)}
          className={`${editButtonClass} ${editing ? editOnClass : editIdleClass}`}
          aria-expanded={editing}
        >
          {!editing && <PencilIcon />}
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>

      {editing && (
        <div className={overlayClass} role="group" aria-label="Add chords">
          <AddChords state={state} actions={actions} />
        </div>
      )}
    </div>
  );
}
