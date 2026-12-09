/** A degree of the key's scale, 1 = the key's own chord (I in major, i in minor) */
export type Degree = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Which chords the scale is harmonized into */
export type Family = 'triads' | 'sevenths';

/** Major, or minor with a major V (the raised 7th of harmonic minor) */
export type Mode = 'major' | 'minor';
