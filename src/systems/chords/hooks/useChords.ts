/**
 * Chord finder page state: the tapped shape, the reading the player picked,
 * the chord box window, and the voicings of that chord up the neck
 */

import { useCallback, useMemo, useState } from 'react';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { fittingWindowStart } from '../utils/chordBox';
import type { ChordShape } from '../types/chordBox';
import { chordName, recognise } from '../utils/recognise';
import type { ChordSpec } from '../utils/recognise';
import { findVoicings, nearestVoicing, shapePosition } from '../utils/voicings';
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
 *   - previousVoicing, nextVoicing: the same chord one position lower or higher, if any
 *   - voicingCount, voicingNumber: how many voicings the chord has, and which one the box
 *     plays counted from 1, or 0 when the box plays a shape of its own
 *   - goToVoicing: play a voicing, keeping the active name and moving the window to it
 *   - pick: load a chord by name, in the voicing nearest the window; false when no shape plays it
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

  const voicings = useMemo(() => (active ? findVoicings(active) : []), [active]);
  const position = shapePosition(shape);
  const nextVoicing = voicings.find((voicing) => shapePosition(voicing) > position);
  const previousVoicing = voicings.filter((voicing) => shapePosition(voicing) < position).at(-1);
  // Which voicing the box plays, counted from 1; 0 when the shape is not one of them
  const voicingNumber =
    voicings.findIndex((voicing) => voicing.every((fret, string) => fret === shape[string])) + 1;

  const setShape = useCallback((next: ChordShape) => {
    setShapeState(next);
    setChosenName('');
  }, []);

  const load = useCallback((voicing: ChordShape, name: string) => {
    setShapeState(voicing);
    setChosenName(name);
    setWindowStart(fittingWindowStart(voicing));
  }, []);

  const goToVoicing = useCallback(
    (voicing: ChordShape) => load(voicing, active?.name ?? ''),
    [active, load]
  );

  const pick = useCallback(
    (spec: ChordSpec): boolean => {
      const voicing = nearestVoicing(findVoicings(spec), windowStart);
      if (!voicing) return false;
      load(voicing, chordName(spec.root, spec.type.suffix, spec.bass));
      return true;
    },
    [windowStart, load]
  );

  return {
    shape,
    setShape,
    windowStart,
    setWindowStart,
    recognition,
    active,
    choose: setChosenName,
    previousVoicing,
    nextVoicing,
    voicingCount: voicings.length,
    voicingNumber,
    goToVoicing,
    pick,
  };
}
