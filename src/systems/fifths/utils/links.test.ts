import { describe, expect, it } from 'vitest';
import { diatonicChords, type MusicalKey } from '@/shared/utils/keys';
import { chordLinks } from './links';

const linksFor = (key: MusicalKey, step: number) =>
  chordLinks(diatonicChords(key)[step], key).map(({ label, href }) => `${label} ${href}`);

describe('chord links', () => {
  it('opens ii of G major on every page', () => {
    expect(linksFor({ fifths: 1, mode: 'major' }, 1)).toEqual([
      'Am /caged/?key=A&q=minor',
      'Am /triads/?key=A&q=minor',
      'Am7 /sevenths/?key=A&q=min7',
      'Dorian /3nps/?key=G&modes=dorian',
    ]);
  });

  it('leaves CAGED out for the diminished chord', () => {
    expect(linksFor({ fifths: 1, mode: 'major' }, 6)).toEqual([
      'F♯° /triads/?key=F%23&q=diminished',
      'F♯m7♭5 /sevenths/?key=F%23&q=min7b5',
      'Locrian /3nps/?key=G&modes=locrian',
    ]);
  });

  it('keys 3NPS by the relative major in a minor key', () => {
    expect(linksFor({ fifths: 1, mode: 'minor' }, 0)).toEqual([
      'Em /caged/?key=E&q=minor',
      'Em /triads/?key=E&q=minor',
      'Em7 /sevenths/?key=E&q=min7',
      'Aeolian /3nps/?key=G&modes=aeolian',
    ]);
  });

  it('gives V its dominant seventh and spells flats for the link', () => {
    expect(linksFor({ fifths: -3, mode: 'major' }, 4)).toEqual([
      'B♭ /caged/?key=Bb&q=major',
      'B♭ /triads/?key=Bb&q=major',
      'B♭7 /sevenths/?key=Bb&q=dom7',
      'Mixolydian /3nps/?key=Eb&modes=mixolydian',
    ]);
  });
});
