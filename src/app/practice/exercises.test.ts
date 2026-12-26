import { describe, expect, it } from 'vitest';
import { FRET_COUNTS, type FretCount } from '@/shared/constants/fretboard';
import { SEVENTH_QUALITIES } from '@/shared/constants/sevenths';
import { accidentals } from '@/shared/utils/accidentals';
import { buildCagedPositions } from '@/shared/utils/cagedPositions';
import { parseRoot } from '@/shared/utils/urlParams';
import { decodeVoicingSelection, encodeVoicingSelection } from '@/shared/utils/voicingUrl';
import { decodeArpeggios, encodeArpeggios } from '@/systems/arpeggios/hooks/useArpeggiosState';
import { decodeCAGED, encodeCAGED } from '@/systems/caged/hooks/useCAGEDState';
import { recognise } from '@/systems/chords/utils/recognise';
import { decodeChords, encodeChords, encodeFrets } from '@/systems/chords/utils/urlState';
import { decodeFindNotes, encodeFindNotes } from '@/systems/find-notes/utils/urlState';
import { decodeMetronome, encodeMetronome } from '@/systems/metronome/utils/urlState';
import { chordInKey } from '@/systems/progressions/utils/harmony';
import {
  decodeProgression,
  encodeProgression,
} from '@/systems/progressions/utils/progressionState';
import { decodeRhythm, encodeRhythm } from '@/systems/rhythm-game/utils/urlState';
import { decodeScales, encodeScales } from '@/systems/scales/hooks/useScalesState';
import { scaleById, scaleInSentence, spellRoot } from '@/systems/scales/utils/scales';
import { SEVENTHS } from '@/systems/sevenths/system';
import { MODES } from '@/systems/three-nps/constants';
import { decodeThreeNps, encodeThreeNps } from '@/systems/three-nps/hooks/useThreeNpsState';
import { modeRoot } from '@/systems/three-nps/utils/threeNps';
import { TRIADS } from '@/systems/triads/system';
import type { AppPage } from '../navigation/pages';
import { EXERCISES } from './exercises';
import { LEARNER_TYPES, TOPICS, type StepKind } from './types';

/** The practice bar is slim on a phone */
const MAX_INSTRUCTION = 110;
const MAX_TITLE = 45;

const KINDS: readonly StepKind[] = ['warmup', 'rhythm', ...TOPICS, 'find'];

const CASES = EXERCISES.flatMap((exercise) =>
  exercise.variants.map((variant) => {
    const fill = (text: string) => text.replaceAll('{variant}', variant.label);
    const params: Record<string, string> = { ...exercise.params, ...variant.params };
    return {
      exercise,
      variant,
      params,
      query: new URLSearchParams(params),
      title: fill(exercise.title),
      text: `${fill(exercise.title)} ${fill(exercise.instruction)}`,
      instruction: fill(exercise.instruction),
      name: `${exercise.kind} ${exercise.type}: ${fill(exercise.title)}`,
    };
  })
);

/** Each page's own decoder and encoder */
const REENCODE: Partial<
  Record<AppPage, (query: URLSearchParams, frets: FretCount) => URLSearchParams>
> = {
  metronome: (query) => encodeMetronome(decodeMetronome(query)),
  rhythm: (query) => encodeRhythm(decodeRhythm(query)),
  find: (query) => encodeFindNotes(decodeFindNotes(query)),
  chords: (query) => encodeChords(decodeChords(query)),
  progressions: (query) => encodeProgression(decodeProgression(query)),
  caged: (query, frets) => encodeCAGED(decodeCAGED(query, frets)),
  scales: (query, frets) => encodeScales(decodeScales(query, frets)),
  '3nps': (query, frets) => encodeThreeNps(decodeThreeNps(query, frets)),
  arpeggios: (query, frets) => encodeArpeggios(decodeArpeggios(query, frets)),
  triads: (query, frets) =>
    encodeVoicingSelection(TRIADS.url, decodeVoicingSelection(TRIADS.url, query, frets)),
  sevenths: (query, frets) =>
    encodeVoicingSelection(SEVENTHS.url, decodeVoicingSelection(SEVENTHS.url, query, frets)),
};

/** Pitch class the decoded page is keyed to; an omitted key is the page's default */
const rootOf = (page: AppPage, query: URLSearchParams): number => {
  switch (page) {
    case 'progressions':
      return decodeProgression(query).key;
    case 'scales':
      return decodeScales(query).root;
    case '3nps':
      return decodeThreeNps(query).root;
    case 'arpeggios':
      return decodeArpeggios(query).root;
    case 'triads':
      return decodeVoicingSelection(TRIADS.url, query).root;
    case 'sevenths':
      return decodeVoicingSelection(SEVENTHS.url, query).root;
    default:
      return decodeCAGED(query).root;
  }
};

describe('the exercise table', () => {
  it.each(KINDS.flatMap((kind) => LEARNER_TYPES.map((type) => ({ kind, type }))))(
    'has enough $kind rows for $type',
    ({ kind, type }) => {
      const rows = EXERCISES.filter((exercise) => exercise.kind === kind && exercise.type === type);
      expect(rows.length).toBeGreaterThanOrEqual(kind === 'warmup' || kind === 'rhythm' ? 3 : 2);
    }
  );

  it('opens each topic on its own page', () => {
    for (const { kind, page } of EXERCISES) {
      expect(page).toBe(kind === 'warmup' ? 'metronome' : kind);
    }
  });

  it('gives every title only once per type and kind', () => {
    const names = CASES.map(({ name }) => name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe.each(CASES)('$name', ({ exercise, variant, params, query, title, text, instruction }) => {
  it('has short text with the variant filled in', () => {
    expect(variant.label).not.toBe('');
    expect(text).not.toMatch(/[{}]/);
    expect(title.length).toBeLessThanOrEqual(MAX_TITLE);
    expect(instruction.length).toBeLessThanOrEqual(MAX_INSTRUCTION);
    expect(instruction).toMatch(/^[A-Z][^;–—]*\.$/);
    // Glyphs, not link spelling, in what the learner reads
    expect(text).not.toMatch(/#|\b[A-G]b/);
  });

  it('keeps every param through the page it opens', () => {
    for (const frets of FRET_COUNTS) {
      const encoded = REENCODE[exercise.page]!(query, frets);
      for (const [param, value] of Object.entries(params)) {
        // These two may equal the page's default, which its link leaves out
        if (param === 'key') {
          expect(parseRoot(value)).toBeDefined();
          expect(rootOf(exercise.page, query)).toBe(parseRoot(value));
        } else if (param === 'frets') {
          expect(encodeFrets(decodeChords(query).shape)).toBe(value);
        } else {
          expect(encoded.get(param), `${param} on ${frets} frets`).toBe(value);
        }
      }
    }
  });

  it('names the music the page shows', () => {
    const { page } = exercise;
    const key = params.key && accidentals(params.key);
    switch (page) {
      case 'caged': {
        const { chordQuality, root, selectedPositions } = decodeCAGED(query);
        expect(text).toContain(`${key} ${chordQuality}`);
        const walk = buildCagedPositions(root);
        expectShapes(
          text,
          selectedPositions.map((position) => walk[position].shape)
        );
        break;
      }
      case 'scales': {
        const { root, scaleId } = decodeScales(query);
        const scale = scaleById(scaleId)!;
        expect(text).toContain(`${spellRoot(root, scale)} ${scaleInSentence(scale)}`);
        break;
      }
      case '3nps': {
        const { root, degrees } = decodeThreeNps(query);
        const named = MODES.map((mode) => mode.name).filter((mode) => text.includes(mode));
        if (named.length > 0) expect(named).toEqual(degrees.map((degree) => MODES[degree].name));
        if (variant.label === key) {
          expect(text).toContain(`${key} major`);
        } else {
          expect(named).toHaveLength(1);
          expect(parseRoot(variant.label.split(' ')[0])).toBe(modeRoot(root, degrees[0]));
        }
        break;
      }
      case 'chords': {
        const recognition = recognise(decodeChords(query).shape);
        const primary = recognition.kind === 'chord' ? recognition.readings[0].name : '';
        expect(accidentals(primary)).toBe(variant.label);
        break;
      }
      case 'progressions': {
        const { key: root, mode, degrees, family } = decodeProgression(query);
        if (variant.label === key) {
          expect(text).toContain(`${key}${mode === 'minor' ? ' minor' : ''}`);
          if (mode === 'major') expect(text).not.toContain('minor');
          // Numerals are written without the seventh, e.g. ii-V-i
          const numerals = degrees.map(
            (degree) => chordInKey(root, mode, degree, 'triads').numeral
          );
          expect(text).toContain(numerals.join('-').replaceAll('°', ''));
        } else {
          const names = degrees.map((degree) => chordInKey(root, mode, degree, family).name);
          expect(variant.label).toBe(`${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);
        }
        break;
      }
      case 'triads':
      case 'sevenths':
      case 'arpeggios': {
        const quality =
          page === 'triads'
            ? decodeVoicingSelection(TRIADS.url, query).quality
            : page === 'sevenths'
              ? decodeVoicingSelection(SEVENTHS.url, query).quality
              : decodeArpeggios(query).quality;
        const seventh =
          quality in SEVENTH_QUALITIES
            ? SEVENTH_QUALITIES[quality as keyof typeof SEVENTH_QUALITIES].short
            : undefined;
        expect(text).toContain(seventh ? `${key}${seventh}` : `${key} ${quality}`);
        if (page === 'arpeggios') expectShapes(text, decodeArpeggios(query).shapes);
        break;
      }
      case 'rhythm': {
        const { panels } = decodeRhythm(query);
        // `beat 4` or `beats 2 and 4` are the panels that differ from a plain quarter note
        if (/^beats? /.test(variant.label)) {
          const beats = panels.flatMap(({ id }, index) => (id === 'quarter' ? [] : [index + 1]));
          expect(variant.label.match(/\d/g)!.map(Number)).toEqual(beats);
        }
        const bar = text.match(/(\d)-beat bar/);
        if (bar) expect(panels).toHaveLength(Number(bar[1]));
        break;
      }
      case 'find':
        // Whole neck names its note keys as the major keys are spelled
        if (params.game === 'neck') {
          expect(parseRoot(variant.label)).toBeDefined();
          expect(variant.label).toMatch(/^([A-G]|[DEAB]♭|F♯)$/);
        }
        break;
      default:
        break;
    }
  });
});

/** Every CAGED shape the text names is on the neck */
function expectShapes(text: string, drawn: readonly string[]) {
  for (const [, letter] of text.matchAll(/\b([CAGED]) shape/g)) expect(drawn).toContain(letter);
}
