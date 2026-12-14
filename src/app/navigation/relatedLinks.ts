/**
 * Links from what a page shows now to other pages that show the same material
 *
 * Each page keeps its settings in the query string, so the links are built
 * from the current path and query alone. Every link is decoded with the
 * source page's own parser and encoded with the target page's own encoder, so
 * it uses the target's public link format and leaves out its defaults. A key,
 * a quality and a position are carried only when both pages mean the same
 * thing by them. A wrong link is worse than a missing one.
 */

import { CAGED_SHAPES_BY_QUALITY, FULL_CAGED_SEQUENCE } from '@/shared/constants/cagedShapes';
import { CHORD_TYPES } from '@/shared/constants/chordTypes';
import { SEVENTH_QUALITIES } from '@/shared/constants/sevenths';
import type { ChordShape } from '@/shared/types/chordShape';
import type { CAGEDPosition } from '@/shared/types/caged';
import type { ChordQuality } from '@/shared/types/core';
import type { SeventhQuality } from '@/shared/types/sevenths';
import type { TriadQuality } from '@/shared/types/triads';
import { accidentals } from '@/shared/utils/accidentals';
import { visibleByAnchor } from '@/shared/utils/anchoredSelection';
import { buildCagedPositions, shapeFret } from '@/shared/utils/cagedPositions';
import { findVoicings, nearestShape } from '@/shared/utils/chordShapes';
import { decodeKey, KEY_NAMES, mod, pitchClass, tonic, type KeyMode } from '@/shared/utils/keys';
import { encodeRoot } from '@/shared/utils/urlParams';
import { decodeVoicingSelection, encodeVoicingSelection } from '@/shared/utils/voicingUrl';
import {
  FRETBOARD_CONSTANTS,
  MAJOR_SCALE_STEPS,
  type FretCount,
} from '@/shared/constants/fretboard';
import { decodeArpeggios, encodeArpeggios } from '@/systems/arpeggios/hooks/useArpeggiosState';
import { familyOf, typeInFamily, type ArpeggioType } from '@/systems/arpeggios/constants/types';
import {
  buildSequence as buildArpeggios,
  visiblePositions,
} from '@/systems/arpeggios/utils/arpeggios';
import { decodeCAGED, encodeCAGED } from '@/systems/caged/hooks/useCAGEDState';
import type { ScaleType } from '@/systems/caged/types';
import { CHORD_NOTE_NAMES } from '@/systems/chords/constants/noteNames';
import { chordName, recognise, type Reading } from '@/systems/chords/utils/recognise';
import { decodeChords, encodeChords } from '@/systems/chords/utils/urlState';
import {
  decodeIntervals,
  encodeIntervals,
  rootPcOf,
} from '@/systems/intervals/hooks/useIntervalsState';
import { decodeNotes, encodeNotes } from '@/systems/notes/hooks/useNotesState';
import { DEGREES, chordInKey } from '@/systems/progressions/utils/harmony';
import {
  decodeProgression,
  encodeProgression,
} from '@/systems/progressions/utils/progressionState';
import {
  decodeScales,
  encodeScales,
  type ScalesState,
} from '@/systems/scales/hooks/useScalesState';
import {
  buildPositions,
  scaleById,
  scaleInSentence,
  type ScalePosition,
} from '@/systems/scales/utils/scales';
import { SEVENTHS } from '@/systems/sevenths/system';
import { decodeThreeNps, encodeThreeNps } from '@/systems/three-nps/hooks/useThreeNpsState';
import { MODES } from '@/systems/three-nps/constants';
import { TRIADS } from '@/systems/triads/system';
import { NAV_GROUPS } from './navItems';
import { pathForPage, type AppPage } from './pages';

export interface RelatedLink {
  page: AppPage;
  /** The target page's name, as the sidebar shows it */
  label: string;
  /** What the link opens there, e.g. `C major, E shape` */
  detail: string;
  /** Path and query, e.g. `/scales/?key=C&scale=major` */
  href: string;
}

type Quality = TriadQuality | SeventhQuality;

/** Chord symbol suffix on the Chords page for each triad and seventh quality */
const CHORD_SUFFIX: Record<Quality, string> = {
  major: '',
  minor: 'm',
  diminished: 'dim',
  augmented: 'aug',
  maj7: 'maj7',
  dom7: '7',
  min7: 'm7',
  min7b5: 'm7b5',
  dim7: 'dim7',
};

const TRIAD_NAMES: Record<TriadQuality, string> = {
  major: 'major',
  minor: 'minor',
  diminished: 'diminished',
  augmented: 'augmented',
};

const isTriad = (quality: Quality): quality is TriadQuality => quality in TRIAD_NAMES;

const isMajorOrMinor = (quality: Quality): quality is ChordQuality =>
  quality === 'major' || quality === 'minor';

/** Scales page ids of the scale a key's notes make */
const KEY_SCALE: Record<KeyMode, string> = { major: 'major', minor: 'minor' };

const MODE_IDS = MODES.map((mode) => mode.name.toLowerCase());

/** A note as the pages show it, spelled as a key of `mode` writes it, e.g. `E♭` */
function noteName(pc: number, mode: KeyMode = 'major'): string {
  return accidentals(KEY_NAMES[mode][pc]);
}

/** E.g. `C minor` for a triad and `Cm7` for a seventh, rooted with the chord chart spelling */
function chordLabel(root: number, quality: Quality): string {
  const note = accidentals(CHORD_NOTE_NAMES[root]);
  return isTriad(quality)
    ? `${note} ${TRIAD_NAMES[quality]}`
    : `${note}${SEVENTH_QUALITIES[quality].short}`;
}

const PAGE_LABELS = new Map(
  NAV_GROUPS.flatMap(({ items }) => items.map((item) => [item.page, item.label] as const))
);

function link(page: AppPage, detail: string, params: URLSearchParams): RelatedLink {
  const query = params.toString();
  return {
    page,
    label: PAGE_LABELS.get(page) ?? page,
    detail,
    href: `${pathForPage(page)}${query ? `?${query}` : ''}`,
  };
}

const sameSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((item) => b.includes(item));

/** E.g. `, E shape` or `, C and G shapes`, for the end of a link's detail */
function shapeList(letters: readonly string[], noun: 'shape' | 'position'): string {
  const unique = [...new Set(letters)];
  if (unique.length === 0) return '';
  if (unique.length === 1) return `, ${unique[0]} ${noun}`;
  return `, ${unique.slice(0, -1).join(', ')} and ${unique.at(-1)} ${noun}s`;
}

const walkKey = ({ shape, basePosition }: CAGEDPosition) => `${shape}@${basePosition}`;

// --- Targets -------------------------------------------------------------

/**
 * CAGED with the chord and, when given, the walk positions. `extra` adds the
 * overlay params and `overlay` names that overlay in the detail.
 */
function cagedLink(
  fretCount: FretCount,
  root: number,
  quality: ChordQuality,
  positions: readonly number[] = [],
  extra: Record<string, string> = {},
  overlay = ''
): RelatedLink {
  const params = new URLSearchParams({ key: encodeRoot(root), q: quality, ...extra });
  if (positions.length > 0) params.set('pos', positions.join(','));
  const state = decodeCAGED(params, fretCount);
  const walk = buildCagedPositions(root, fretCount);
  const shapes =
    positions.length === 0
      ? ''
      : state.selectedPositions.length === walk.length
        ? ', every shape'
        : shapeList(
            state.selectedPositions.map((index) => walk[index].shape),
            'shape'
          );
  return link(
    'caged',
    `${noteName(root, quality)} ${quality}${overlay}${shapes}`,
    encodeCAGED(state)
  );
}

/**
 * Arpeggios with the type and, when the page can show exactly the same boxes,
 * the walk positions as shape letters and an anchor
 */
function arpeggiosLink(
  fretCount: FretCount,
  root: number,
  type: ArpeggioType,
  positions: readonly CAGEDPosition[] = [],
  everyPosition = false
): RelatedLink {
  const base = { key: encodeRoot(root), type };
  const detail = chordLabel(root, type);
  if (everyPosition) {
    const params = new URLSearchParams({
      ...base,
      shapes: FULL_CAGED_SEQUENCE.join(',').toLowerCase(),
      neck: '1',
    });
    return link(
      'arpeggios',
      `${detail}, every shape`,
      encodeArpeggios(decodeArpeggios(params, fretCount))
    );
  }
  if (positions.length > 0) {
    const lowest = Math.min(...positions.map((p) => p.basePosition));
    const params = new URLSearchParams({
      ...base,
      shapes: positions.map((p) => p.shape.toLowerCase()).join(','),
      at: String(lowest),
    });
    const state = decodeArpeggios(params, fretCount);
    const shown = visiblePositions(
      buildArpeggios(root, type, fretCount),
      state.shapes,
      state.anchorFret,
      state.wholeNeck
    );
    if (sameSet(shown.map(walkKey), positions.map(walkKey))) {
      const shapes = shapeList(
        positions.map((p) => p.shape),
        'shape'
      );
      return link('arpeggios', `${detail}${shapes}`, encodeArpeggios(state));
    }
  }
  return link(
    'arpeggios',
    detail,
    encodeArpeggios(decodeArpeggios(new URLSearchParams(base), fretCount))
  );
}

/** The voicing pages: the key and the quality, with every other setting at its default */
function triadsLink(root: number, quality: TriadQuality): RelatedLink {
  const config = TRIADS.url;
  const params = new URLSearchParams({ key: encodeRoot(root), q: quality });
  return link(
    'triads',
    chordLabel(root, quality),
    encodeVoicingSelection(config, decodeVoicingSelection(config, params))
  );
}

function seventhsLink(root: number, quality: SeventhQuality): RelatedLink {
  const config = SEVENTHS.url;
  const params = new URLSearchParams({ key: encodeRoot(root), q: quality });
  return link(
    'sevenths',
    chordLabel(root, quality),
    encodeVoicingSelection(config, decodeVoicingSelection(config, params))
  );
}

/** Triads for a triad quality, 7ths for a seventh */
function voicingLink(root: number, quality: Quality): RelatedLink {
  return isTriad(quality) ? triadsLink(root, quality) : seventhsLink(root, quality);
}

/**
 * The Chords page with a shape of the chord: `shape` when it plays that
 * chord, otherwise the found voicing nearest `nearFret`. Nothing when the
 * chord has no playable shape.
 */
function chordsLink(
  root: number,
  quality: Quality,
  nearFret: number,
  shape?: ChordShape,
  detail = chordLabel(root, quality)
): RelatedLink | undefined {
  const suffix = CHORD_SUFFIX[quality];
  const name = chordName(root, suffix, root);
  const readingsOf = (candidate: ChordShape): Reading[] => {
    const recognition = recognise(candidate);
    return recognition.kind === 'chord' ? [...recognition.readings] : [];
  };
  let chosen =
    shape && readingsOf(shape).some((reading) => reading.name === name) ? shape : undefined;
  if (!chosen) {
    const type = CHORD_TYPES.find((candidate) => candidate.suffix === suffix);
    if (!type) return undefined;
    chosen = nearestShape(findVoicings({ root, type, bass: root }), Math.max(nearFret, 1));
  }
  if (!chosen) return undefined;
  const readings = readingsOf(chosen);
  if (!readings.some((reading) => reading.name === name)) return undefined;
  // The page shows the primary reading unless the link names another
  const as = readings[0].name === name ? '' : name;
  return link('chords', detail, encodeChords({ shape: chosen, as }));
}

/** The CAGED page's own shape for one walk position, as a chord shape */
function cagedChordShape(
  quality: ChordQuality,
  { shape, basePosition }: CAGEDPosition
): ChordShape {
  return CAGED_SHAPES_BY_QUALITY[quality][shape].pattern.map((fret) =>
    fret === -1 ? null : shapeFret(fret, basePosition)
  );
}

function progressionsLink(root: number, mode: KeyMode): RelatedLink {
  const params = new URLSearchParams({ key: KEY_NAMES[mode][root], q: mode });
  return link(
    'progressions',
    `${noteName(root, mode)} ${mode}`,
    encodeProgression(decodeProgression(params))
  );
}

/** Positions the Scales page shows for its state, as its own page draws them */
function shownScalePositions(state: ScalesState): ScalePosition[] {
  const scale = scaleById(state.scaleId);
  if (!scale) return [];
  const sequence = buildPositions(state.root, scale, state.system, state.fretCount);
  const shown = visibleByAnchor(sequence, state.ids, state.anchorFret, state.wholeNeck, {
    idOf: (p) => p.id,
    positionOf: (p) => p.startFret,
  });
  return shown.length > 0 ? shown : sequence.slice(0, 1);
}

/** The CAGED walk position a Scales CAGED box is built on: same letter, nearest fret */
function walkIndexOfScalePosition(walk: readonly CAGEDPosition[], position: ScalePosition): number {
  let best = -1;
  walk.forEach((entry, index) => {
    if (entry.shape !== position.id) return;
    const distance = Math.abs(entry.basePosition - position.startFret);
    if (best === -1 || distance < Math.abs(walk[best].basePosition - position.startFret)) {
      best = index;
    }
  });
  return best;
}

/** Scales in CAGED positions, with the walk positions when the page can show exactly those */
function scalesLink(
  fretCount: FretCount,
  root: number,
  scaleId: string,
  detail: string,
  positions: readonly number[] = []
): RelatedLink {
  const base = { key: encodeRoot(root), scale: scaleId, sys: 'caged' };
  const walk = buildCagedPositions(root, fretCount);
  if (positions.length === walk.length) {
    const params = new URLSearchParams({ ...base, pos: FULL_CAGED_SEQUENCE.join(','), neck: '1' });
    return link(
      'scales',
      `${detail}, every position`,
      encodeScales(decodeScales(params, fretCount))
    );
  }
  if (positions.length > 0) {
    const scale = scaleById(scaleId)!;
    const sequence = buildPositions(root, scale, 'caged', fretCount);
    const wanted = positions.map((index) => walk[index]);
    const lowest = wanted.reduce((low, p) => (p.basePosition < low.basePosition ? p : low));
    const lead = sequence.find(
      (candidate) => walkKey(walk[walkIndexOfScalePosition(walk, candidate)]) === walkKey(lowest)
    );
    const params = new URLSearchParams({
      ...base,
      pos: wanted.map((p) => p.shape).join(','),
      at: String(lead?.startFret ?? lowest.basePosition),
    });
    const state = decodeScales(params, fretCount);
    const shown = shownScalePositions(state).map((p) =>
      walkKey(walk[walkIndexOfScalePosition(walk, p)])
    );
    if (sameSet(shown, wanted.map(walkKey))) {
      const shapes = shapeList(
        wanted.map((p) => p.shape),
        'position'
      );
      return link('scales', `${detail}${shapes}`, encodeScales(state));
    }
  }
  // Without a position the page opens in its own default system
  const params = new URLSearchParams({ key: base.key, scale: scaleId });
  return link('scales', detail, encodeScales(decodeScales(params, fretCount)));
}

/**
 * 3NPS shows the modes of a major scale, keyed by that parent major scale.
 * A mode of it, such as A Aeolian, opens as the parent key with that mode.
 */
function threeNpsLink(
  fretCount: FretCount,
  root: number,
  modeIndex: number,
  detail: string
): RelatedLink {
  const parent = mod(root - MAJOR_SCALE_STEPS[modeIndex], 12);
  const params = new URLSearchParams({ key: encodeRoot(parent), modes: MODE_IDS[modeIndex] });
  return link('3nps', detail, encodeThreeNps(decodeThreeNps(params, fretCount)));
}

// --- Sources -------------------------------------------------------------

function fromCaged(params: URLSearchParams, fretCount: FretCount): RelatedLink[] {
  const { root, chordQuality: quality, selectedPositions } = decodeCAGED(params, fretCount);
  const walk = buildCagedPositions(root, fretCount);
  const selected = selectedPositions.map((index) => walk[index]);
  const everyPosition = selected.length === walk.length;
  const key = `${noteName(root, quality)} ${quality}`;
  const lead = selected[0];
  const links = [
    scalesLink(fretCount, root, KEY_SCALE[quality], key, selectedPositions),
    arpeggiosLink(fretCount, root, quality, everyPosition ? [] : selected, everyPosition),
    triadsLink(root, quality),
    chordsLink(
      root,
      quality,
      lead.basePosition,
      cagedChordShape(quality, lead),
      selected.length === 1 ? `${chordLabel(root, quality)}, ${lead.shape} shape` : undefined
    ),
    progressionsLink(root, quality),
  ];
  return links.filter((item): item is RelatedLink => item !== undefined);
}

function fromVoicing(fretCount: FretCount, root: number, quality: Quality): RelatedLink[] {
  const other = typeInFamily(quality, familyOf(quality) === 'triads' ? 'sevenths' : 'triads');
  // An augmented triad has no seventh chord here that holds it
  const otherFits = quality !== 'augmented';
  return [
    isMajorOrMinor(quality) ? cagedLink(fretCount, root, quality) : undefined,
    arpeggiosLink(fretCount, root, quality),
    otherFits ? voicingLink(root, other) : undefined,
    chordsLink(root, quality, 0),
  ].filter((item): item is RelatedLink => item !== undefined);
}

function fromArpeggios(params: URLSearchParams, fretCount: FretCount): RelatedLink[] {
  const state = decodeArpeggios(params, fretCount);
  const { root, quality } = state;
  const walk = buildCagedPositions(root, fretCount);
  const shown = visiblePositions(
    buildArpeggios(root, quality, fretCount),
    state.shapes,
    state.anchorFret,
    state.wholeNeck
  );
  const positions = shown
    .map((position) => walk.findIndex((entry) => walkKey(entry) === walkKey(position)))
    .filter((index) => index !== -1);
  return [
    isMajorOrMinor(quality) ? cagedLink(fretCount, root, quality, positions) : undefined,
    voicingLink(root, quality),
    chordsLink(root, quality, state.anchorFret),
  ].filter((item): item is RelatedLink => item !== undefined);
}

/** Triad and seventh qualities by their chord symbol suffix */
const QUALITY_BY_SUFFIX = new Map(
  (Object.entries(CHORD_SUFFIX) as [Quality, string][]).map(([quality, suffix]) => [
    suffix,
    quality,
  ])
);

/** The walk position whose CAGED shape holds every note of a chord shape, as `cagedShapeOf` decides */
function walkIndexOfChordShape(shape: ChordShape, root: number, quality: ChordQuality): number {
  const sounding = shape.flatMap((fret, string) => (fret === null ? [] : [{ string, fret }]));
  if (sounding.length < 4) return -1;
  return buildCagedPositions(root).findIndex(({ shape: letter, basePosition }) =>
    sounding.every(
      ({ string, fret }) =>
        shapeFret(CAGED_SHAPES_BY_QUALITY[quality][letter].pattern[string], basePosition) === fret
    )
  );
}

function fromChords(params: URLSearchParams, fretCount: FretCount): RelatedLink[] {
  const { shape, as } = decodeChords(params);
  const recognition = recognise(shape);
  if (recognition.kind !== 'chord') return [];
  const reading =
    recognition.readings.find((candidate) => candidate.name === as) ?? recognition.readings[0];
  const quality = QUALITY_BY_SUFFIX.get(reading.type.suffix);
  if (!quality) return [];
  const { root } = reading;
  let caged: RelatedLink | undefined;
  if (isMajorOrMinor(quality)) {
    const index = walkIndexOfChordShape(shape, root, quality);
    caged = cagedLink(fretCount, root, quality, index === -1 ? [] : [index]);
  }
  return [caged, arpeggiosLink(fretCount, root, quality), voicingLink(root, quality)].filter(
    (item): item is RelatedLink => item !== undefined
  );
}

function fromProgressions(params: URLSearchParams, fretCount: FretCount): RelatedLink[] {
  const { key, mode, family } = decodeProgression(params);
  const chords = DEGREES.map((degree) => {
    const chord = chordInKey(key, mode, degree, family);
    return chordsLink(chord.root, chord.quality, 0, undefined, `${chord.name} (${chord.numeral})`);
  });
  return [
    cagedLink(fretCount, key, mode),
    scalesLink(fretCount, key, KEY_SCALE[mode], `${noteName(key, mode)} ${mode}`),
    ...chords,
  ].filter((item): item is RelatedLink => item !== undefined);
}

/**
 * Each Scales page scale on CAGED, as the chord it is built on and the
 * overlay that draws the same notes around that chord. Scales missing here
 * have no CAGED overlay or no major or minor tonic chord.
 */
const SCALE_ON_CAGED: Record<string, { q: ChordQuality; extra: Record<string, string> }> = {
  major: { q: 'major', extra: { scale: 'major' satisfies ScaleType } },
  ionian: { q: 'major', extra: { scale: 'major' satisfies ScaleType } },
  minor: { q: 'minor', extra: { scale: 'naturalMinor' satisfies ScaleType } },
  aeolian: { q: 'minor', extra: { scale: 'naturalMinor' satisfies ScaleType } },
  'harmonic-minor': { q: 'minor', extra: { scale: 'harmonicMinor' satisfies ScaleType } },
  'melodic-minor': { q: 'minor', extra: { scale: 'melodicMinor' satisfies ScaleType } },
  dorian: { q: 'minor', extra: { scale: 'dorian' satisfies ScaleType } },
  phrygian: { q: 'minor', extra: { scale: 'phrygian' satisfies ScaleType } },
  lydian: { q: 'major', extra: { scale: 'lydian' satisfies ScaleType } },
  mixolydian: { q: 'major', extra: { scale: 'mixolydian' satisfies ScaleType } },
  'major-pentatonic': { q: 'major', extra: { penta: '1' } },
  'minor-pentatonic': { q: 'minor', extra: { penta: '1' } },
  // The CAGED blue note is ♭3 over a major chord and ♭5 over a minor one, as these scales add
  'major-blues': { q: 'major', extra: { penta: '1', blues: '1' } },
  blues: { q: 'minor', extra: { penta: '1', blues: '1' } },
};

/** The major-scale mode a Scales page scale is, 0 = Ionian, or -1 */
function majorModeOf(scaleId: string): number {
  const id = scaleId === 'major' ? 'ionian' : scaleId === 'minor' ? 'aeolian' : scaleId;
  return MODE_IDS.indexOf(id);
}

function fromScales(params: URLSearchParams, fretCount: FretCount): RelatedLink[] {
  const state = decodeScales(params, fretCount);
  const scale = scaleById(state.scaleId);
  if (!scale) return [];
  const caged = SCALE_ON_CAGED[scale.id];
  const name = noteName(state.root, caged?.q ?? 'major');
  const links: RelatedLink[] = [];
  if (caged) {
    const walk = buildCagedPositions(state.root, fretCount);
    const positions =
      state.system === 'caged'
        ? shownScalePositions(state).map((position) => walkIndexOfScalePosition(walk, position))
        : [];
    links.push(
      cagedLink(
        fretCount,
        state.root,
        caged.q,
        positions,
        caged.extra,
        ` with the ${scaleInSentence(scale)} scale`
      )
    );
  }
  const modeIndex = majorModeOf(scale.id);
  if (modeIndex !== -1) {
    links.push(threeNpsLink(fretCount, state.root, modeIndex, `${name} ${scaleInSentence(scale)}`));
  }
  return links;
}

function fromThreeNps(params: URLSearchParams, fretCount: FretCount): RelatedLink[] {
  const { root } = decodeThreeNps(params, fretCount);
  const key = `${noteName(root)} major`;
  return [
    cagedLink(fretCount, root, 'major'),
    link(
      'scales',
      key,
      encodeScales(decodeScales(new URLSearchParams({ key: encodeRoot(root), scale: 'major' })))
    ),
  ];
}

function fromFifths(params: URLSearchParams, fretCount: FretCount): RelatedLink[] {
  const key = decodeKey(params);
  const root = pitchClass(tonic(key));
  return [
    cagedLink(fretCount, root, key.mode),
    scalesLink(fretCount, root, KEY_SCALE[key.mode], `${noteName(root, key.mode)} ${key.mode}`),
    progressionsLink(root, key.mode),
  ];
}

function fromNotes(params: URLSearchParams): RelatedLink[] {
  const { rootPc } = decodeNotes(params);
  const target = decodeIntervals(new URLSearchParams({ key: encodeRoot(rootPc) }));
  return [link('intervals', `Intervals from ${noteName(rootPc)}`, encodeIntervals(target))];
}

function fromIntervals(params: URLSearchParams, fretCount: FretCount): RelatedLink[] {
  const rootPc = rootPcOf(decodeIntervals(params, fretCount));
  const target = decodeNotes(new URLSearchParams({ key: encodeRoot(rootPc) }));
  return [link('notes', `Every ${noteName(rootPc)}`, encodeNotes(target))];
}

const SOURCES: Partial<
  Record<AppPage, (params: URLSearchParams, fretCount: FretCount) => RelatedLink[]>
> = {
  caged: fromCaged,
  scales: fromScales,
  '3nps': fromThreeNps,
  arpeggios: fromArpeggios,
  triads: (params, fretCount) => {
    const { root, quality } = decodeVoicingSelection(TRIADS.url, params);
    return fromVoicing(fretCount, root, quality);
  },
  sevenths: (params, fretCount) => {
    const { root, quality } = decodeVoicingSelection(SEVENTHS.url, params);
    return fromVoicing(fretCount, root, quality);
  },
  chords: fromChords,
  progressions: fromProgressions,
  fifths: fromFifths,
  notes: fromNotes,
  intervals: fromIntervals,
};

/**
 * Links to the other pages that show what `page` shows with the settings in
 * `search`, e.g. `?key=C&pos=3` on CAGED. Empty for pages with nothing related.
 */
export function relatedLinks(
  page: AppPage,
  search: string,
  fretCount: FretCount = FRETBOARD_CONSTANTS.DEFAULT_FRET_COUNT
): RelatedLink[] {
  return SOURCES[page]?.(new URLSearchParams(search), fretCount) ?? [];
}
