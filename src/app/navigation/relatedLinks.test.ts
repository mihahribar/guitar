import { describe, expect, it } from 'vitest';
import { buildCagedPositions } from '@/shared/utils/cagedPositions';
import { decodeKey, encodeKey } from '@/shared/utils/keys';
import { decodeVoicingSelection, encodeVoicingSelection } from '@/shared/utils/voicingUrl';
import { decodeArpeggios, encodeArpeggios } from '@/systems/arpeggios/hooks/useArpeggiosState';
import { buildSequence, visiblePositions } from '@/systems/arpeggios/utils/arpeggios';
import { decodeCAGED, encodeCAGED } from '@/systems/caged/hooks/useCAGEDState';
import { recognise } from '@/systems/chords/utils/recognise';
import { decodeChords, encodeChords } from '@/systems/chords/utils/urlState';
import {
  decodeIntervals,
  encodeIntervals,
  rootPcOf,
} from '@/systems/intervals/hooks/useIntervalsState';
import { decodeNotes, encodeNotes } from '@/systems/notes/hooks/useNotesState';
import {
  decodeProgression,
  encodeProgression,
} from '@/systems/progressions/utils/progressionState';
import { decodeScales, encodeScales } from '@/systems/scales/hooks/useScalesState';
import { buildPositions, scaleById } from '@/systems/scales/utils/scales';
import { SEVENTHS } from '@/systems/sevenths/system';
import { decodeThreeNps, encodeThreeNps } from '@/systems/three-nps/hooks/useThreeNpsState';
import { TRIADS } from '@/systems/triads/system';
import { APP_PAGES, hasRelatedLinks, type AppPage } from './pages';
import { relatedLinks, type RelatedLink } from './relatedLinks';

/** Each target page's own decoder and encoder, to check a link round-trips unchanged */
const FORMATS: Partial<Record<AppPage, (params: URLSearchParams) => URLSearchParams>> = {
  caged: (p) => encodeCAGED(decodeCAGED(p)),
  scales: (p) => encodeScales(decodeScales(p)),
  '3nps': (p) => encodeThreeNps(decodeThreeNps(p)),
  arpeggios: (p) => encodeArpeggios(decodeArpeggios(p)),
  triads: (p) => encodeVoicingSelection(TRIADS.url, decodeVoicingSelection(TRIADS.url, p)),
  sevenths: (p) => encodeVoicingSelection(SEVENTHS.url, decodeVoicingSelection(SEVENTHS.url, p)),
  chords: (p) => encodeChords(decodeChords(p)),
  progressions: (p) => encodeProgression(decodeProgression(p)),
  fifths: (p) => encodeKey(decodeKey(p)),
  notes: (p) => encodeNotes(decodeNotes(p)),
  intervals: (p) => encodeIntervals(decodeIntervals(p)),
};

const queryOf = (link: RelatedLink) => new URLSearchParams(link.href.split('?')[1] ?? '');

function only(links: RelatedLink[], page: AppPage): RelatedLink {
  const matches = links.filter((link) => link.page === page);
  expect(matches).toHaveLength(1);
  return matches[0];
}

/** Walk positions, as `shape@fret`, that the Arpeggios page draws for a link */
function arpeggioBoxes(link: RelatedLink): string[] {
  const state = decodeArpeggios(queryOf(link));
  return visiblePositions(
    buildSequence(state.root, state.quality),
    state.shapes,
    state.anchorFret,
    state.wholeNeck
  ).map((p) => `${p.shape}@${p.basePosition}`);
}

/** Box ids and first frets the Scales page draws for a link */
function scaleBoxes(link: RelatedLink): string[] {
  const state = decodeScales(queryOf(link));
  const sequence = buildPositions(state.root, scaleById(state.scaleId)!, state.system);
  return sequence
    .filter((p) =>
      state.wholeNeck
        ? state.ids.includes(p.id)
        : state.ids.includes(p.id) &&
          // The one of each id nearest the anchor, as visibleByAnchor picks it
          sequence
            .filter((other) => other.id === p.id)
            .every(
              (other) =>
                Math.abs(other.startFret - state.anchorFret) >=
                Math.abs(p.startFret - state.anchorFret)
            )
    )
    .map((p) => `${p.id}@${p.startFret}`);
}

/** Positions on CAGED's walk, as `shape@fret` */
function cagedBoxes(link: RelatedLink): string[] {
  const state = decodeCAGED(queryOf(link));
  const walk = buildCagedPositions(state.root);
  return state.selectedPositions.map((i) => `${walk[i].shape}@${walk[i].basePosition}`);
}

function chordNameOf(link: RelatedLink): string {
  const { shape, as } = decodeChords(queryOf(link));
  const recognition = recognise(shape);
  if (recognition.kind !== 'chord') throw new Error(`${link.href} plays no chord`);
  return (recognition.readings.find((r) => r.name === as) ?? recognition.readings[0]).name;
}

describe('relatedLinks', () => {
  describe('from CAGED, C major with the E shape selected', () => {
    const links = relatedLinks('caged', '?pos=3');

    it('opens the same E position on Scales', () => {
      const scales = only(links, 'scales');
      const state = decodeScales(queryOf(scales));
      expect(state).toMatchObject({ root: 0, scaleId: 'major', system: 'caged', ids: ['E'] });
      expect(scaleBoxes(scales)).toEqual(['E@7']);
      expect(scales.detail).toBe('C major, E position');
    });

    it('opens the E shape on Arpeggios', () => {
      const arpeggios = only(links, 'arpeggios');
      expect(decodeArpeggios(queryOf(arpeggios))).toMatchObject({ root: 0, quality: 'major' });
      expect(arpeggioBoxes(arpeggios)).toEqual(['E@8']);
    });

    it('opens C major on Triads and Progressions', () => {
      expect(decodeVoicingSelection(TRIADS.url, queryOf(only(links, 'triads')))).toMatchObject({
        root: 0,
        quality: 'major',
      });
      expect(decodeProgression(queryOf(only(links, 'progressions')))).toMatchObject({
        key: 0,
        mode: 'major',
      });
    });

    it('opens the E shape barre chord on Chords', () => {
      const chords = only(links, 'chords');
      expect(chordNameOf(chords)).toBe('C');
      expect(queryOf(chords).get('frets')).toBe('8-10-10-9-8-8');
    });
  });

  it('carries a flat minor key in ASCII to every page', () => {
    const links = relatedLinks('caged', '?key=Eb&q=minor&pos=1');
    for (const link of links) expect(link.href).toMatch(/^[\x20-\x7e]+$/);
    expect(decodeScales(queryOf(only(links, 'scales')))).toMatchObject({
      root: 3,
      scaleId: 'minor',
    });
    expect(decodeArpeggios(queryOf(only(links, 'arpeggios')))).toMatchObject({
      root: 3,
      quality: 'minor',
    });
    expect(decodeVoicingSelection(TRIADS.url, queryOf(only(links, 'triads')))).toMatchObject({
      root: 3,
      quality: 'minor',
    });
    expect(chordNameOf(only(links, 'chords'))).toBe('Ebm');
    expect(only(links, 'progressions').href).toBe('/progressions/?key=Eb&q=minor');
    // The C shape is the second position of E♭ on the walk
    expect(arpeggioBoxes(only(links, 'arpeggios'))).toEqual(['C@3']);
  });

  it('opens every shape on the whole neck when CAGED shows them all', () => {
    const links = relatedLinks('caged', '?key=G&pos=all');
    const arpeggios = decodeArpeggios(queryOf(only(links, 'arpeggios')));
    expect(arpeggios).toMatchObject({ root: 7, wholeNeck: true });
    expect(arpeggios.shapes).toHaveLength(5);
    const scales = decodeScales(queryOf(only(links, 'scales')));
    expect(scales).toMatchObject({ root: 7, system: 'caged', wholeNeck: true });
    expect(scales.ids).toHaveLength(5);
  });

  it('carries two neighbouring shapes, and drops a pair the other pages cannot show', () => {
    const pair = relatedLinks('caged', '?pos=0,2');
    expect(arpeggioBoxes(only(pair, 'arpeggios'))).toEqual(['C@0', 'G@5']);
    expect(scaleBoxes(only(pair, 'scales'))).toEqual(['C@0', 'G@4']);

    // C at fret 0 and C at fret 12 share a letter, which the other pages show once
    const octaves = relatedLinks('caged', '?pos=0,5');
    expect(only(octaves, 'arpeggios').href).toBe('/arpeggios/');
    expect(decodeScales(queryOf(only(octaves, 'scales')))).toMatchObject({
      root: 0,
      scaleId: 'major',
      system: 'nps',
    });
  });

  it('links a minor triad to CAGED, Arpeggios, its seventh and Chords', () => {
    const links = relatedLinks('triads', '?key=F%23&q=minor');
    expect(links.map((l) => l.page)).toEqual(['caged', 'arpeggios', 'sevenths', 'chords']);
    expect(decodeCAGED(queryOf(only(links, 'caged')))).toMatchObject({
      root: 6,
      chordQuality: 'minor',
    });
    expect(decodeArpeggios(queryOf(only(links, 'arpeggios')))).toMatchObject({
      root: 6,
      quality: 'minor',
    });
    expect(decodeVoicingSelection(SEVENTHS.url, queryOf(only(links, 'sevenths')))).toMatchObject({
      root: 6,
      quality: 'min7',
    });
    expect(chordNameOf(only(links, 'chords'))).toBe('F#m');
  });

  it('leaves CAGED and 7ths out for an augmented triad', () => {
    const links = relatedLinks('triads', '?q=augmented');
    expect(links.map((l) => l.page)).toEqual(['arpeggios', 'chords']);
    expect(chordNameOf(only(links, 'chords'))).toBe('Caug');
  });

  it('links a dominant seventh to its arpeggio, the triad under it and Chords, but not CAGED', () => {
    const links = relatedLinks('sevenths', '?key=Bb&q=dom7');
    expect(links.map((l) => l.page)).toEqual(['arpeggios', 'triads', 'chords']);
    expect(decodeArpeggios(queryOf(only(links, 'arpeggios')))).toMatchObject({
      root: 10,
      quality: 'dom7',
    });
    expect(decodeVoicingSelection(TRIADS.url, queryOf(only(links, 'triads')))).toMatchObject({
      root: 10,
      quality: 'major',
    });
    expect(chordNameOf(only(links, 'chords'))).toBe('Bb7');
  });

  it('opens the boxes an arpeggio shows as the same CAGED positions', () => {
    const source = '?key=A&type=minor&shapes=e,d&at=5';
    const links = relatedLinks('arpeggios', source);
    const caged = only(links, 'caged');
    expect(decodeCAGED(queryOf(caged))).toMatchObject({ root: 9, chordQuality: 'minor' });
    const shown = visiblePositions(
      buildSequence(9, 'minor'),
      ['E', 'D'],
      decodeArpeggios(new URLSearchParams(source)).anchorFret,
      false
    ).map((p) => `${p.shape}@${p.basePosition}`);
    expect(cagedBoxes(caged)).toEqual(shown);
  });

  it('opens a barred chord shape as its CAGED shape', () => {
    // D major in the C shape, barred at fret 2
    const caged = only(relatedLinks('chords', '?frets=x54232'), 'caged');
    expect(decodeCAGED(queryOf(caged))).toMatchObject({ root: 2, chordQuality: 'major' });
    expect(cagedBoxes(caged)).toEqual(['C@2']);
  });

  it('opens an open A minor chord as the A shape on CAGED', () => {
    const links = relatedLinks('chords', '?frets=x02210');
    const caged = only(links, 'caged');
    expect(decodeCAGED(queryOf(caged))).toMatchObject({ root: 9, chordQuality: 'minor' });
    expect(cagedBoxes(caged)).toEqual(['A@0']);
    expect(decodeArpeggios(queryOf(only(links, 'arpeggios')))).toMatchObject({
      root: 9,
      quality: 'minor',
    });
  });

  it('opens each chord of a minor key on Chords', () => {
    const links = relatedLinks('progressions', '?key=Bb&q=minor');
    expect(links.filter((l) => l.page === 'chords').map(chordNameOf)).toEqual([
      'Bbm',
      'Cdim',
      'C#',
      'Ebm',
      'F',
      'F#',
      'Ab',
    ]);
    expect(decodeCAGED(queryOf(only(links, 'caged')))).toMatchObject({
      root: 10,
      chordQuality: 'minor',
    });
    expect(decodeScales(queryOf(only(links, 'scales')))).toMatchObject({
      root: 10,
      scaleId: 'minor',
    });
  });

  it('opens the seventh chords of the key when Progressions shows 7ths', () => {
    const links = relatedLinks('progressions', '?chords=7');
    expect(links.filter((l) => l.page === 'chords').map(chordNameOf)).toEqual([
      'Cmaj7',
      'Dm7',
      'Em7',
      'Fmaj7',
      'G7',
      'Am7',
      'Bm7b5',
    ]);
  });

  it('opens a CAGED scale position as the same CAGED shape with the scale overlay', () => {
    const links = relatedLinks('scales', '?key=C&scale=major&sys=caged&pos=E&at=7');
    const caged = only(links, 'caged');
    expect(decodeCAGED(queryOf(caged))).toMatchObject({
      root: 0,
      chordQuality: 'major',
      showScale: true,
      selectedScale: 'major',
    });
    expect(cagedBoxes(caged)).toEqual(['E@8']);
    expect(decodeThreeNps(queryOf(only(links, '3nps')))).toMatchObject({ root: 0, degrees: [0] });
  });

  it('opens a mode on 3NPS by its parent major scale', () => {
    const links = relatedLinks('scales', '?key=A&scale=dorian');
    // A Dorian is the second mode of G major
    expect(decodeThreeNps(queryOf(only(links, '3nps')))).toMatchObject({ root: 7, degrees: [1] });
    expect(decodeCAGED(queryOf(only(links, 'caged')))).toMatchObject({
      root: 9,
      chordQuality: 'minor',
      selectedScale: 'dorian',
    });
  });

  it('opens the blues scale as the CAGED pentatonic with its blue note', () => {
    const caged = only(relatedLinks('scales', '?key=E&scale=blues'), 'caged');
    expect(decodeCAGED(queryOf(caged))).toMatchObject({
      root: 4,
      chordQuality: 'minor',
      showPentatonic: true,
      showBlues: true,
    });
  });

  it('links 3NPS to CAGED and Scales in its major key', () => {
    const links = relatedLinks('3nps', '?key=G');
    expect(decodeCAGED(queryOf(only(links, 'caged')))).toMatchObject({ root: 7 });
    expect(decodeScales(queryOf(only(links, 'scales')))).toMatchObject({
      root: 7,
      scaleId: 'major',
    });
  });

  it('links a key on the circle of fifths to CAGED, Scales and Progressions', () => {
    const links = relatedLinks('fifths', '?key=Eb&q=minor');
    expect(links.map((l) => l.page)).toEqual(['caged', 'scales', 'progressions']);
    expect(decodeCAGED(queryOf(only(links, 'caged')))).toMatchObject({
      root: 3,
      chordQuality: 'minor',
    });
    expect(decodeProgression(queryOf(only(links, 'progressions')))).toMatchObject({
      key: 3,
      mode: 'minor',
    });
  });

  it('reads and builds positions on a 24-fret neck', () => {
    // D major's top CAGED shape, E at fret 22, exists only on a 24-fret neck
    const links = relatedLinks('caged', '?key=D&pos=9', 24);
    const state = decodeArpeggios(queryOf(only(links, 'arpeggios')), 24);
    const boxes = visiblePositions(
      buildSequence(state.root, state.quality, 24),
      state.shapes,
      state.anchorFret,
      state.wholeNeck
    ).map((p) => `${p.shape}@${p.basePosition}`);
    expect(boxes).toEqual(['E@22']);
    // A note above fret 21 keeps its pitch on Notes
    const notes = only(relatedLinks('intervals', '?str=6&at=22', 24), 'notes');
    expect(decodeNotes(queryOf(notes)).rootPc).toBe(2);
  });

  it('opens the selected note as the root on Intervals, and back', () => {
    const intervals = only(relatedLinks('notes', '?key=Db'), 'intervals');
    expect(rootPcOf(decodeIntervals(queryOf(intervals)))).toBe(1);
    const notes = only(relatedLinks('intervals', intervals.href.split('?')[1]), 'notes');
    expect(decodeNotes(queryOf(notes)).rootPc).toBe(1);
  });

  it('returns nothing for pages with nothing related', () => {
    for (const page of ['rhythm', 'metronome', 'find', 'practice'] as const) {
      expect(hasRelatedLinks(page)).toBe(false);
      expect(relatedLinks(page, '?key=C')).toEqual([]);
    }
    expect(relatedLinks('scales', '?scale=whole-tone')).toEqual([]);
  });

  it('shows the button on exactly the pages that have links', () => {
    for (const page of APP_PAGES) {
      expect(hasRelatedLinks(page), page).toBe(relatedLinks(page, '').length > 0);
    }
  });

  it('writes every link in its target page format, with the defaults left out', () => {
    const sources: [AppPage, string][] = [
      ['caged', ''],
      ['caged', '?key=F%23&q=minor&pos=2'],
      ['triads', '?key=Ab&q=diminished'],
      ['sevenths', '?q=min7b5'],
      ['arpeggios', '?type=dim7&shapes=a'],
      ['chords', ''],
      ['progressions', '?key=E'],
      ['scales', '?key=D&scale=mixolydian&sys=caged&pos=A,G&at=4'],
      ['3nps', ''],
      ['fifths', '?key=Gb'],
      ['notes', ''],
      ['intervals', '?str=6&at=5'],
    ];
    for (const [page, search] of sources) {
      for (const link of relatedLinks(page, search)) {
        expect(link.page).not.toBe(page);
        expect(APP_PAGES).toContain(link.page);
        expect(link.href.startsWith(`/${link.page}/`)).toBe(true);
        const query = queryOf(link).toString();
        expect(FORMATS[link.page]!(queryOf(link)).toString(), link.href).toBe(query);
      }
    }
  });
});
