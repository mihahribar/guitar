/**
 * A note name, chord symbol or tone label as a page shows it: `Bb` becomes
 * `B♭`, `F#m7b5` becomes `F♯m7♭5`, `b3` becomes `♭3`. Links keep the ASCII
 * spelling, so convert only where text is shown.
 *
 * Every lowercase `b` in these strings is a flat: no chord suffix (`m`, `maj`,
 * `dim`, `aug`, `sus`, `add`) contains one. Never pass it prose.
 */
export function accidentals(text: string): string {
  return text.replace(/#/g, '♯').replace(/b/g, '♭');
}
