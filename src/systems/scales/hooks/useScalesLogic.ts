import { useMemo } from 'react';
import { visibleByAnchor } from '@/shared/utils/anchoredSelection';
import { centerFret, coverageMap, fretKey, fretSpan } from '@/shared/utils/fretPositions';
import { buildNeckDots, type PatternNote } from '@/shared/utils/neckDots';
import { POSITION_COLORS, SCALES } from '@/shared/constants/scales';
import {
  buildPositions,
  displayDegree,
  positionColorIndex,
  positionIds,
  scaleById,
  spellScale,
  type ScaleNote,
  type ScalePosition,
} from '@/shared/utils/scales';
import type { LabelMode, ScalesState } from './useScalesState';

/** What a dot says under the current label mode */
function labelFor(mode: LabelMode, degree: string, note: string): string | undefined {
  if (mode === 'degrees') return degree === '1' ? undefined : displayDegree(degree);
  if (mode === 'notes') return note;
  return undefined;
}

/** Positions shown: the selected ones near the anchor, or all of them on Whole Neck */
function visiblePositions(state: ScalesState, sequence: readonly ScalePosition[]) {
  const shown = visibleByAnchor(sequence, state.ids, state.anchorFret, state.wholeNeck, {
    idOf: (p) => p.id,
    positionOf: (p) => p.startFret,
  });
  return shown.length > 0 ? shown : sequence.slice(0, 1);
}

/**
 * Derived scale data and the neck to draw: each shown position in its own
 * colour, with the scale's tonic marked M as on the 3NPS page.
 */
export function useScalesLogic(state: ScalesState) {
  const { root, scaleId, system, labels, fretCount } = state;
  const scale = scaleById(scaleId) ?? SCALES[0];
  const allIds = positionIds(scale, system);

  const sequence = useMemo(
    () => buildPositions(root, scale, system, fretCount),
    [root, scale, system, fretCount]
  );
  const visible = useMemo(() => visiblePositions(state, sequence), [state, sequence]);
  const names = useMemo(() => spellScale(root, scale), [root, scale]);

  const colorOf = (id: string) =>
    POSITION_COLORS[positionColorIndex(scale, id, system) % POSITION_COLORS.length];

  const neck = useMemo(() => {
    const notes = new Map<string, ScaleNote>();
    for (const p of visible) for (const n of p.notes) notes.set(fretKey(n.stringIndex, n.fret), n);
    const pattern = new Map<string, PatternNote>();
    for (const [k, indices] of coverageMap(visible, (p) => allIds.indexOf(p.id))) {
      const note = notes.get(k)!;
      pattern.set(k, {
        colors: indices.map(
          (index) =>
            POSITION_COLORS[
              positionColorIndex(scale, allIds[index], system) % POSITION_COLORS.length
            ]
        ),
        label: labelFor(labels, scale.degrees[note.degree], names[note.degree]),
        key: note.degree === 0 ? 'M' : undefined,
      });
    }
    return buildNeckDots({ pattern });
  }, [visible, allIds, labels, scale, names, system]);

  const fretRange = useMemo(
    () => fretSpan(visible.flatMap((p) => p.notes.map((n) => n.fret))),
    [visible]
  );

  return {
    scale,
    allIds,
    colorOf,
    neck,
    fretRange,
    scrollToFret: state.wholeNeck ? undefined : centerFret(fretRange),
  };
}
