/**
 * Notation Display Component
 *
 * Renders a rhythm pattern as standard music notation. Sixteenth patterns are
 * beamed by note length, with dots for dotted eighths, and triplets carry a
 * bracketed 3 over a beam that joins only the notes played.
 */

import React, { useLayoutEffect, useMemo, useRef } from 'react';
import type { RhythmNote, RhythmPattern } from '../../types/rhythm';
import {
  QuarterNote,
  QuarterRest,
  TwoEighthsBeamed,
  EighthNote,
  EighthRest,
  SixteenthNote,
  SixteenthRest,
  TripletNotes,
  NoteHeadFilled,
  NoteStem,
  NoteBeam,
  TripletBracket,
} from './NotationSymbols';

/**
 * Render two eighth notes with proper beaming
 */
const renderTwoEighths = (notes: RhythmNote[]): React.ReactElement => {
  const hasRest = notes.some((n) => n.isRest);

  if (hasRest) {
    // Render individually with spacing
    return (
      <g>
        <g transform="translate(8, 0)">{notes[0].isRest ? <EighthRest /> : <EighthNote />}</g>
        <g transform="translate(32, 0)">{notes[1].isRest ? <EighthRest /> : <EighthNote />}</g>
      </g>
    );
  }

  // Beam connected eighth notes
  return (
    <g transform="translate(8, 0)">
      <TwoEighthsBeamed />
    </g>
  );
};

/**
 * Render three triplet notes with bracket
 */
const renderTriplets = (notes: RhythmNote[]): React.ReactElement => {
  const hasRest = notes.some((n) => n.isRest);

  if (hasRest) {
    // The beam joins only the played notes; a lone note gets a flag instead
    const played = notes.flatMap((note, i) => (note.isRest ? [] : [i]));
    const beamed = played.length > 1;
    return (
      <g>
        {notes.map((note, i) => (
          <g key={i} transform={`translate(${i * 18}, 0)`}>
            {note.isRest ? (
              <EighthRest />
            ) : beamed ? (
              <g>
                <NoteHeadFilled />
                <NoteStem />
              </g>
            ) : (
              <EighthNote />
            )}
          </g>
        ))}
        {beamed && (
          <NoteBeam x1={played[0] * 18 + 10.5} x2={played[played.length - 1] * 18 + 10.5} />
        )}
        <TripletBracket width={57} />
      </g>
    );
  }

  // All notes, use the preset
  return <TripletNotes />;
};

/** Stem position inside a note group, matching `NoteStem` */
const STEM_X = 10.5;
/** Space a note or rest takes up, and the extra a dot needs */
const NOTE_ADVANCE = 17;
const DOT_ADVANCE = 6;
/** Length of a second beam on a sixteenth with no sixteenth beside it */
const STUB_LENGTH = 7;
/** Matches the beam layout in `NoteBeam`: second beam 6 below the first, 4 thick */
const FIRST_BEAM_Y = -16;
const SECOND_BEAM_Y = FIRST_BEAM_Y + 6;

const isSixteenth = (note: RhythmNote) => Math.abs(note.duration - 0.25) < 0.01;
const isDotted = (note: RhythmNote) => Math.abs(note.duration - 0.75) < 0.01;

/** Rhythm dot, right of a note head or rest */
const Dot: React.FC<{ y: number }> = ({ y }) => (
  <circle cx="15" cy={y} r="1.8" fill="currentColor" />
);

/**
 * Render a beat of sixteenths, eighths and dotted eighths in standard
 * notation. Played notes share one beam; a second beam joins sixteenths that
 * sit next to each other, and a sixteenth on its own gets a short stub
 * pointing into the group. A lone played note gets flags instead.
 */
const renderSixteenths = (notes: RhythmNote[]): React.ReactElement => {
  let x = 0;
  const placed = notes.map((note) => {
    const at = x;
    x += NOTE_ADVANCE + (isDotted(note) ? DOT_ADVANCE : 0);
    return { note, x: at };
  });
  const played = placed.filter(({ note }) => !note.isRest);
  const beamed = played.length > 1;

  // Second beams, from stem to stem, or a stub for a sixteenth on its own
  const secondBeams: { x1: number; x2: number }[] = [];
  if (beamed) {
    played.forEach(({ note, x: noteX }, i) => {
      if (!isSixteenth(note)) return;
      const stem = noteX + STEM_X;
      const next = played[i + 1];
      const previous = played[i - 1];
      if (next && isSixteenth(next.note)) {
        secondBeams.push({ x1: stem, x2: next.x + STEM_X });
      } else if (!(previous && isSixteenth(previous.note))) {
        secondBeams.push(
          i === 0 ? { x1: stem, x2: stem + STUB_LENGTH } : { x1: stem - STUB_LENGTH, x2: stem }
        );
      }
    });
  }

  return (
    <g>
      {placed.map(({ note, x: noteX }, i) => {
        const dotted = isDotted(note);
        let symbol: React.ReactElement;
        if (note.isRest) {
          symbol = isSixteenth(note) ? <SixteenthRest /> : <EighthRest />;
        } else if (beamed) {
          symbol = (
            <>
              <NoteHeadFilled />
              <NoteStem />
            </>
          );
        } else {
          symbol = isSixteenth(note) ? <SixteenthNote /> : <EighthNote />;
        }
        return (
          <g key={i} transform={`translate(${noteX}, 0)`}>
            {symbol}
            {dotted && <Dot y={note.isRest ? 0 : 10} />}
          </g>
        );
      })}
      {beamed && (
        <rect
          x={played[0].x + STEM_X}
          y={FIRST_BEAM_Y}
          width={played[played.length - 1].x - played[0].x}
          height="4"
          fill="currentColor"
        />
      )}
      {secondBeams.map(({ x1, x2 }) => (
        <rect key={x1} x={x1} y={SECOND_BEAM_Y} width={x2 - x1} height="4" fill="currentColor" />
      ))}
    </g>
  );
};

interface NotationDisplayProps {
  /** Pattern to render as music notation */
  pattern: RhythmPattern;
  /** Optional className for styling */
  className?: string;
}

/**
 * Size of the window onto the notation. It is fixed so every pattern draws at
 * the same scale. Square, like the boxes that hold it, so the width alone sets
 * the scale.
 */
const VIEW_WIDTH = 70;
const VIEW_HEIGHT = 70;
/**
 * Every pattern's notes span from the beam at y -16 to the note heads at +16.
 * The window is centered on that band, not on the whole drawing, so heads line
 * up across patterns and a triplet bracket sits above them.
 */
const VIEW_Y = -VIEW_HEIGHT / 2;

/**
 * Main notation display component. The notation is centered across its box
 * after it renders, because each pattern's drawing has a different width.
 */
export const NotationDisplay: React.FC<NotationDisplayProps> = ({ pattern, className = '' }) => {
  const renderedNotation = useMemo(() => {
    const { notes } = pattern;

    switch (pattern.category) {
      case 'quarter':
        return (
          <g transform="translate(25, 0)">{notes[0].isRest ? <QuarterRest /> : <QuarterNote />}</g>
        );
      case 'eighths':
        return renderTwoEighths(notes);
      case 'triplets':
        return renderTriplets(notes);
      case 'sixteenths':
        return renderSixteenths(notes);
    }
  }, [pattern]);

  const svgRef = useRef<SVGSVGElement>(null);
  const notationRef = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const box = notationRef.current?.getBBox();
    if (!box || !svgRef.current) return;
    const x = box.x + box.width / 2 - VIEW_WIDTH / 2;
    svgRef.current.setAttribute('viewBox', `${x} ${VIEW_Y} ${VIEW_WIDTH} ${VIEW_HEIGHT}`);
  }, [renderedNotation]);

  return (
    <svg
      role="img"
      ref={svgRef}
      viewBox={`0 ${VIEW_Y} ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      // The top of a triplet bracket reaches just past the window
      overflow="visible"
      className={`w-full h-full ${className}`}
      aria-label={`Rhythm pattern: ${pattern.name}`}
    >
      <g ref={notationRef}>{renderedNotation}</g>
    </svg>
  );
};
