/**
 * Chord finder page state: the tapped shape, the reading the player picked,
 * and the chord box window
 */

import { useCallback, useMemo, useState } from 'react';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { fittingWindowStart } from '@/shared/utils/chordBox';
import type { ChordShape } from '@/shared/types/chordBox';
import { recognise } from '../utils/recognise';
import { decodeChords, encodeChords } from '../utils/urlState';

/**
 * State for the chord finder, read from the link once and written back on change
 *
 * @returns Object containing:
 *   - shape, setShape: the tapped frets; a new shape clears the chosen name
 *   - windowStart, setWindowStart: first fret the box shows, not kept in the link
 *   - recognition: what `recognise` makes of the shape
 *   - active: the chosen reading, or the primary one; `undefined` when nothing names a chord
 *   - choose: pick a reading by name
 */
export function useChords() {
  const [initial] = useState(() => decodeChords(new URLSearchParams(window.location.search)));
  const [shape, setShapeState] = useState<ChordShape>(initial.shape);
  const [chosenName, setChosenName] = useState(initial.as);
  const [windowStart, setWindowStart] = useState(() => fittingWindowStart(initial.shape));

  const recognition = useMemo(() => recognise(shape), [shape]);
  const readings = recognition.kind === 'chord' ? recognition.readings : [];
  // A name from the link that isn't a reading of this shape falls back to the primary
  const active = readings.find((reading) => reading.name === chosenName) ?? readings[0];
  const as = active && active !== readings[0] ? active.name : '';

  useUrlSync(useMemo(() => encodeChords({ shape, as }), [shape, as]));

  const setShape = useCallback((next: ChordShape) => {
    setShapeState(next);
    setChosenName('');
  }, []);

  return {
    shape,
    setShape,
    windowStart,
    setWindowStart,
    recognition,
    active,
    choose: setChosenName,
  };
}
