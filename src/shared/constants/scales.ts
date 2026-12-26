/**
 * The scales the page offers, written as degrees from the root. Semitones,
 * note spelling and the tonic chord are all derived from these degrees, so a
 * scale is defined in one place.
 */

export type ScaleFamily = 'pentatonic' | 'major' | 'modes' | 'other';

export interface ScaleDef {
  /** Written into links as `scale=`, so renaming one breaks links already sent */
  id: string;
  name: string;
  family: ScaleFamily;
  /** Degrees in ascending order, e.g. `['1', 'b3', '4', '5', 'b7']` */
  degrees: readonly string[];
  /**
   * A scale built on another one plus extra notes, such as the blues on the
   * minor pentatonic: its positions are the base scale's boxes with the extra
   * notes added inside them, as players learn them.
   */
  base?: string;
}

export const SCALE_FAMILIES: readonly { id: ScaleFamily; name: string }[] = [
  { id: 'pentatonic', name: 'Pentatonic and blues' },
  { id: 'major', name: 'Major and minor' },
  { id: 'modes', name: 'Modes' },
  { id: 'other', name: 'Other' },
];

export const SCALES: readonly ScaleDef[] = [
  {
    id: 'minor-pentatonic',
    name: 'Minor pentatonic',
    family: 'pentatonic',
    degrees: ['1', 'b3', '4', '5', 'b7'],
  },
  {
    id: 'major-pentatonic',
    name: 'Major pentatonic',
    family: 'pentatonic',
    degrees: ['1', '2', '3', '5', '6'],
  },
  {
    id: 'blues',
    name: 'Blues',
    family: 'pentatonic',
    degrees: ['1', 'b3', '4', 'b5', '5', 'b7'],
    base: 'minor-pentatonic',
  },
  {
    id: 'major-blues',
    name: 'Major blues',
    family: 'pentatonic',
    degrees: ['1', '2', 'b3', '3', '5', '6'],
    base: 'major-pentatonic',
  },
  { id: 'major', name: 'Major', family: 'major', degrees: ['1', '2', '3', '4', '5', '6', '7'] },
  {
    id: 'minor',
    name: 'Natural minor',
    family: 'major',
    degrees: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
  },
  {
    id: 'harmonic-minor',
    name: 'Harmonic minor',
    family: 'major',
    degrees: ['1', '2', 'b3', '4', '5', 'b6', '7'],
  },
  {
    id: 'melodic-minor',
    name: 'Melodic minor',
    family: 'major',
    degrees: ['1', '2', 'b3', '4', '5', '6', '7'],
  },
  { id: 'ionian', name: 'Ionian', family: 'modes', degrees: ['1', '2', '3', '4', '5', '6', '7'] },
  { id: 'dorian', name: 'Dorian', family: 'modes', degrees: ['1', '2', 'b3', '4', '5', '6', 'b7'] },
  {
    id: 'phrygian',
    name: 'Phrygian',
    family: 'modes',
    degrees: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'],
  },
  { id: 'lydian', name: 'Lydian', family: 'modes', degrees: ['1', '2', '3', '#4', '5', '6', '7'] },
  {
    id: 'mixolydian',
    name: 'Mixolydian',
    family: 'modes',
    degrees: ['1', '2', '3', '4', '5', '6', 'b7'],
  },
  {
    id: 'aeolian',
    name: 'Aeolian',
    family: 'modes',
    degrees: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
  },
  {
    id: 'locrian',
    name: 'Locrian',
    family: 'modes',
    degrees: ['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7'],
  },
  {
    id: 'phrygian-dominant',
    name: 'Phrygian dominant',
    family: 'other',
    degrees: ['1', 'b2', '3', '4', '5', 'b6', 'b7'],
  },
  {
    id: 'whole-tone',
    name: 'Whole tone',
    family: 'other',
    degrees: ['1', '2', '3', '#4', '#5', 'b7'],
  },
  {
    id: 'diminished-hw',
    name: 'Diminished (half-whole)',
    family: 'other',
    degrees: ['1', 'b2', 'b3', '3', '#4', '5', '6', 'b7'],
  },
  {
    id: 'diminished-wh',
    name: 'Diminished (whole-half)',
    family: 'other',
    degrees: ['1', '2', 'b3', '4', 'b5', 'b6', '6', '7'],
  },
];

export const DEFAULT_SCALE_ID = 'minor-pentatonic';

/**
 * One colour per position, in walk order: the 3NPS mode colours, Ionian to
 * Locrian, plus one for the 8-note scales. The first is also the root's colour.
 */
export const POSITION_COLORS = [
  '#FF6B6B',
  '#FF9F43',
  '#E1B12C',
  '#1DD1A1',
  '#45B7D1',
  '#54A0FF',
  '#A55EEA',
  '#F78FB3',
];
