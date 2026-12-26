import type { Song } from '../types';
import { NOTHING_ELSE_MATTERS } from './nothingElseMatters';
import { SULTANS_OF_SWING } from './sultansOfSwing';

/** Every song on the page; the first one opens when a link names none */
export const SONGS: readonly Song[] = [SULTANS_OF_SWING, NOTHING_ELSE_MATTERS];
