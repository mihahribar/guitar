import type { CSSProperties, ReactNode } from 'react';
import { createSplitColorStyle } from '../utils/splitColor';

/** One line of the legend: a mark drawn the way the neck draws it, its name, and a gloss */
export interface LegendRow {
  key: string;
  mark: ReactNode;
  name: string;
  text?: ReactNode;
}

/**
 * One control and what it does. A switch passes `on`, drawn as a filled or
 * empty dot unless it passes its own `mark`, such as the icon it shows; a
 * button passes its `mark`, or none.
 */
interface ControlRow {
  name: string;
  text: string;
  on?: boolean;
  mark?: ReactNode;
}

const dotClass = 'inline-flex items-center justify-center w-4 h-4 rounded-full';
const labelledClass =
  'inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-medium text-white';

/**
 * A note dot as the neck draws it: filled with one pattern's colour, or split
 * between several, with an optional label (R, 3, the open string's letter) and
 * the root's dark ring or the pentatonic's green one.
 */
export function NoteMark({
  colors,
  label,
  ring,
}: {
  colors: readonly string[];
  label?: string;
  ring?: 'key' | 'pent';
}) {
  const style: CSSProperties = {
    ...createSplitColorStyle(colors),
    ...(ring && { boxShadow: `0 0 0 2px var(--ring-${ring})` }),
  };
  return (
    <span
      className={`fretboard-rings ${label ? labelledClass : dotClass}`}
      style={style}
      aria-hidden="true"
    >
      {label}
    </span>
  );
}

const overlayClasses = {
  pent: 'border-green-600 dark:border-green-500 bg-green-600/30 dark:bg-green-500/30',
  blue: 'border-blue-600 dark:border-blue-400 bg-blue-600/30 dark:bg-blue-400/30',
  scale: 'border-violet-600 dark:border-violet-500 bg-violet-500/30',
};

/** An overlay note: a tinted dot with a coloured rim, as the neck draws one */
export function OverlayMark({ kind }: { kind: keyof typeof overlayClasses }) {
  return <span className={`${dotClass} border-2 ${overlayClasses[kind]}`} aria-hidden="true" />;
}

/** A note name on an empty fret, as All Notes draws it */
export function NameMark() {
  return (
    <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400" aria-hidden="true">
      F
    </span>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="text-left">
      <h3 className="text-xs font-medium text-gray-900 dark:text-gray-100">{title}</h3>
      <dl className="mt-3 grid grid-cols-[1.25rem_1fr] items-center gap-x-3 gap-y-1.5 text-xs">
        {children}
      </dl>
    </section>
  );
}

const nameClass = 'font-medium text-gray-900 dark:text-gray-100';

function StateDot({ on }: { on: boolean }) {
  return (
    <span
      className={`w-2 h-2 rounded-full ${on ? 'bg-gray-900 dark:bg-gray-100' : 'ring-1 ring-inset ring-gray-400'}`}
      aria-hidden="true"
    />
  );
}

/**
 * The top of a page's info overlay, above the keyboard shortcuts: what each
 * mark means and what each control does, side by side. `notes` holds a page's
 * extra facts, such as the G–B string shift.
 */
export default function InfoDetails({
  legend,
  legendTitle = 'On the neck',
  controls,
  controlsTitle = 'Switches',
  notes = [],
}: {
  legend?: readonly LegendRow[];
  legendTitle?: string;
  controls: readonly ControlRow[];
  controlsTitle?: string;
  notes?: readonly string[];
}) {
  const noteList = notes.map((note) => (
    <p key={note} className="mt-3 text-left text-xs text-gray-500 dark:text-gray-400">
      {note}
    </p>
  ));
  return (
    <div className={`grid gap-x-8 gap-y-4 ${legend ? 'sm:grid-cols-2' : ''}`}>
      {legend && (
        <div>
          <Section title={legendTitle}>
            {legend.map(({ key, mark, name, text }) => (
              <div key={key} className="contents">
                <dt className="flex justify-center">{mark}</dt>
                <dd className="text-gray-600 dark:text-gray-300">
                  <span className={nameClass}>{name}</span>
                  {text && <>, {text}</>}
                </dd>
              </div>
            ))}
          </Section>
          {noteList}
        </div>
      )}
      <div>
        <Section title={controlsTitle}>
          {controls.map(({ name, on, text, mark }) => (
            <div key={name} className="contents">
              <dt className="flex justify-center">
                {mark ?? (on !== undefined && <StateDot on={on} />)}
              </dt>
              <dd className="text-gray-600 dark:text-gray-300">
                <span className={nameClass}>{name}</span>
                {on !== undefined && `, ${on ? 'on' : 'off'}`}. {text}
              </dd>
            </div>
          ))}
        </Section>
        {!legend && noteList}
      </div>
    </div>
  );
}
