import { memo, useEffect, useRef } from 'react';
import type { StringIndex, FretNumber } from '../types/core';
import { STRING_NAMES } from '../utils/musicTheory';
import { UI_CONSTANTS } from '../constants/fretboard';
import { useHandedness } from '../hooks/handedness';
import { fretCenterX, fretOrder } from '../utils/handedness';

/**
 * Props interface for shared FretboardDisplay component
 */
interface FretboardDisplayProps {
  /** Whether to overlay additional scale/pattern information */
  showOverlay?: boolean;
  /** Whether to display note names on natural notes */
  showNoteNames: boolean;
  /** Function to determine if a main dot should be shown at position */
  shouldShowDot: (stringIndex: StringIndex, fretNumber: FretNumber) => boolean;
  /** Function to get CSS styling for main dots (colors, gradients) */
  getDotStyle: (
    stringIndex: StringIndex,
    fretNumber: FretNumber
  ) => React.CSSProperties | undefined;
  /** Function to check if position contains key notes (roots, etc.) */
  isKeyNote: (stringIndex: StringIndex, fretNumber: FretNumber) => boolean;
  /** Function to determine if overlay dot should be shown at position */
  shouldShowOverlayDot?: (stringIndex: StringIndex, fretNumber: FretNumber) => boolean;
  /** Function to determine if note name should be displayed at position */
  shouldShowNoteName: (stringIndex: StringIndex, fretNumber: FretNumber) => boolean;
  /** Function to get note name string for specific position */
  getNoteNameAtFret: (stringIndex: StringIndex, fretNumber: FretNumber) => string;
  /** Whether to show scale overlay dots */
  showScaleOverlay?: boolean;
  /** Function to determine if scale dot should be shown at position */
  shouldShowScaleDot?: (stringIndex: StringIndex, fretNumber: FretNumber) => boolean;
  /** Accessible name of the fretboard, e.g. "Guitar fretboard showing C major" */
  ariaLabel: string;
  /** Optional key note indicator text */
  keyNoteIndicator?: string;
  /**
   * Optional text for every main dot (e.g. a chord tone like "R" or "♭3").
   * When it returns a label, that label replaces the key note indicator.
   */
  getDotLabel?: (stringIndex: StringIndex, fretNumber: FretNumber) => string | undefined;
  /**
   * Optional words appended to a main dot's screen reader label, e.g. "next
   * chord", for pages where dots play different roles.
   */
  getDotDescription?: (stringIndex: StringIndex, fretNumber: FretNumber) => string | undefined;
  /**
   * Fret number (1-based, may be fractional for "between two frets") to smooth-scroll
   * into the horizontal center of the viewport whenever this value changes.
   * No-op when undefined or when the table already fits the container.
   */
  scrollToFret?: number;
  /**
   * Optional label for an accent note drawn outside the main pattern (e.g. the
   * blues "♭5"). A position with a label and no main dot gets a labelled blue dot,
   * in place of the overlay or scale dot.
   */
  getAccentLabel?: (stringIndex: StringIndex, fretNumber: FretNumber) => string | undefined;
  /**
   * Makes every fret tappable, the open strings included (fret 0). Each gets a
   * transparent button over it; they stay out of the tab order, since 126 tab
   * stops would bury the page's own controls, which must offer the same choice.
   */
  onFretSelect?: (stringIndex: StringIndex, fretNumber: FretNumber) => void;
}

/**
 * The bone nut on fret 1's open-string side. Drawn as an inset shadow: a collapsed
 * border beside the table's last column widens it and puts a scrollbar under the neck.
 */
const NUT_LEFT = 'border-l-0 shadow-[inset_4px_0_0_var(--nut)]';
const NUT_RIGHT = 'shadow-[inset_-4px_0_0_var(--nut)]';

/** Single inlays sit between the G and D strings, the double one at 12 between B-G and D-A */
const INLAY_ROWS: Record<number, readonly StringIndex[]> = { 12: [1, 3] };
const SINGLE_INLAY_ROWS: readonly StringIndex[] = [2];

/** Wound strings (D, A, low E) are warmer and thicker; heights in px, high E first */
const STRING_HEIGHTS = [1, 1, 1.5, 2, 2.5, 3] as const;

/** Blue body for an accent note, shared by the fret dots and the open-string labels */
const ACCENT_CLASSES =
  'border-2 border-blue-600 dark:border-blue-400 bg-blue-600/30 dark:bg-blue-400/30 text-blue-900 dark:text-blue-100';

/**
 * Shared guitar fretboard display component for all learning systems
 *
 * Renders an interactive guitar fretboard that can display any guitar learning system
 * patterns including chords, scales, arpeggios, etc. Uses a table-based layout with
 * CSS Grid for precise positioning and supports multiple display modes.
 *
 * @param props - FretboardDisplayProps containing display options and calculation functions
 *
 * @returns JSX table element representing guitar fretboard with appropriate ARIA labels
 *
 * @accessibility
 * - Uses semantic table structure with proper headings
 * - Includes ARIA labels for screen reader navigation
 * - Provides descriptive role and aria-label attributes
 * - Fret markers indicate common position references (3rd, 5th, 7th, 9th, 12th frets)
 *
 * @styling
 * - Responsive design adapting to mobile and desktop layouts
 * - Dark mode support with appropriate color schemes
 * - Visual hierarchy with main dots, overlay dots, and note names
 * - CSS custom properties for precise fretboard spacing
 *
 * @performance
 * - Uses React.memo for props-based re-rendering optimization
 * - Minimal DOM updates through conditional rendering of overlays
 * - Efficient iteration over fixed fretboard dimensions (6 strings × 21 frets)
 */
function FretboardDisplay({
  showOverlay = false,
  showNoteNames,
  shouldShowDot,
  getDotStyle,
  isKeyNote,
  shouldShowOverlayDot,
  shouldShowNoteName,
  getNoteNameAtFret,
  showScaleOverlay = false,
  shouldShowScaleDot,
  ariaLabel,
  keyNoteIndicator = 'R',
  getDotLabel,
  getDotDescription,
  scrollToFret,
  getAccentLabel,
  onFretSelect,
}: FretboardDisplayProps) {
  /** The dot's description as a suffix for its aria-label, or nothing */
  const describe = (si: StringIndex, fi: FretNumber) => {
    const description = getDotDescription?.(si, fi);
    return description ? `, ${description}` : '';
  };

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  // Left-handed, the frets run 21 to 1 and the string labels sit right of the neck
  const { leftHanded } = useHandedness();
  const frets = fretOrder(leftHanded);

  // Smooth-scroll the active fret into the horizontal center of the viewport when
  // `scrollToFret` changes. No-op if the table already fits inside the container, so
  // desktop users (where the whole neck is visible) never see a jump.
  useEffect(() => {
    if (scrollToFret == null) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const { clientWidth, scrollWidth } = container;
    const overflow = scrollWidth - clientWidth;
    if (overflow <= 0) return; // already fully visible

    const centerX = fretCenterX(scrollToFret, scrollWidth, leftHanded);
    const target = Math.max(0, Math.min(overflow, centerX - clientWidth / 2));

    container.scrollTo({ left: target, behavior: 'smooth' });
  }, [scrollToFret, leftHanded]);

  // Build stacked rings via box-shadow (each ring +2px wider than previous).
  // Order: innermost = key note, then pentatonic, then scale.
  const buildRings = (isKey: boolean, isPent: boolean, isScale: boolean, startOffset = 0) => {
    const shadows: string[] = [];
    let offset = startOffset;
    if (isKey) {
      shadows.push(`0 0 0 2px var(--ring-key)`);
      offset += 2;
    }
    if (isPent) {
      shadows.push(`0 0 0 ${offset + 2}px var(--ring-pent)`);
      offset += 2;
    }
    if (isScale) {
      shadows.push(`0 0 0 ${offset + 2}px var(--ring-scale)`);
    }
    return shadows.join(', ');
  };

  // Render a string-name label (E A D G B E). When the open string (fret 0) is
  // played by the current shape — or carries a pentatonic/scale overlay note —
  // the letter is wrapped in a circle styled like the fret dot it represents,
  // instead of adding a separate fret-0 column to the neck.
  const renderStringLabel = (si: StringIndex, stringName: string) => {
    const hasMain = shouldShowDot(si, 0);
    const isKey = isKeyNote(si, 0);
    const isPent = showOverlay && !!shouldShowOverlayDot?.(si, 0);
    const isScale = showScaleOverlay && !!shouldShowScaleDot?.(si, 0);
    const accentLabel = getAccentLabel?.(si, 0);

    // Always render the letter inside the same fixed-size centered box, so the
    // label sits in the exact same spot whether or not it gets circled.
    const layout = 'inline-flex items-center justify-center w-6 h-6 rounded-full';

    if (!hasMain && !isPent && !isScale && !accentLabel) {
      return <span className={layout}>{stringName}</span>;
    }

    const badgeBase = `${layout} text-xs font-medium shadow-sm fretboard-rings`;
    const openLabel = `${stringName} string played open`;

    // Chord-shape note: solid body color, rings stacked for any overlays.
    if (hasMain) {
      const baseStyle = getDotStyle(si, 0) || {};
      const ringShadow = buildRings(isKey, isPent, isScale, 0);
      // A page that labels its dots labels the open string the same way
      const dotLabel = getDotLabel?.(si, 0);
      return (
        <span
          className={`${badgeBase} text-white`}
          style={ringShadow ? { ...baseStyle, boxShadow: ringShadow } : baseStyle}
          aria-label={`${openLabel}${dotLabel ? ` ${dotLabel}` : ''}${isKey ? ' (root note)' : ''}${describe(si, 0)}`}
        >
          {dotLabel ?? stringName}
        </span>
      );
    }

    // Accent note (e.g. the blue note): blue circle, violet ring if scale too.
    if (accentLabel) {
      const ringShadow = isScale ? `0 0 0 2px var(--ring-scale)` : undefined;
      return (
        <span
          className={`${badgeBase} ${ACCENT_CLASSES}`}
          style={ringShadow ? { boxShadow: ringShadow } : undefined}
          aria-label={`${openLabel} (blue note ${accentLabel})`}
        >
          {stringName}
        </span>
      );
    }

    // Pentatonic note (no chord-shape dot): green circle, violet ring if scale too.
    if (isPent) {
      const ringShadow = isScale ? `0 0 0 2px var(--ring-scale)` : undefined;
      return (
        <span
          className={`${badgeBase} border-2 border-green-600 dark:border-green-500 bg-green-600/30 dark:bg-green-500/30 text-green-900 dark:text-green-100`}
          style={ringShadow ? { boxShadow: ringShadow } : undefined}
          aria-label={`${openLabel} (overlay note)`}
        >
          {stringName}
        </span>
      );
    }

    // Scale note only: violet circle.
    return (
      <span
        className={`${badgeBase} border-2 border-violet-600 dark:border-violet-500 bg-violet-500/30 dark:bg-violet-500/30 text-violet-900 dark:text-violet-100`}
        aria-label={`${openLabel} (scale note)`}
      >
        {stringName}
      </span>
    );
  };

  // Render the contents of a single fret cell (string line, dot/overlays, note
  // name).
  const renderCellInner = (si: StringIndex, fi: FretNumber, stringName: string) => {
    const fretLabel = `fret ${fi}`;
    const hasMain = shouldShowDot(si, fi);
    const isKey = isKeyNote(si, fi);
    const isPent = showOverlay && !!shouldShowOverlayDot?.(si, fi);
    const isScale = showScaleOverlay && !!shouldShowScaleDot?.(si, fi);
    const accentLabel = getAccentLabel?.(si, fi);

    let dot: React.ReactNode = null;
    if (hasMain) {
      const baseStyle = getDotStyle(si, fi) || {};
      const ringShadow = buildRings(isKey, isPent, isScale, 0);
      const dotLabel = getDotLabel?.(si, fi);
      dot = (
        <div
          className="absolute z-[2] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium shadow-sm fretboard-rings"
          style={ringShadow ? { ...baseStyle, boxShadow: ringShadow } : baseStyle}
          aria-label={`${isKey ? 'Key note' : 'Pattern note'}${dotLabel ? ` ${dotLabel}` : ''}${isPent ? ' (also overlay note)' : ''}${isScale ? ' (also scale note)' : ''} on ${stringName} string, ${fretLabel}${describe(si, fi)}`}
        >
          {dotLabel ?? (isKey ? keyNoteIndicator : '')}
        </div>
      );
    } else if (accentLabel) {
      // Accent note (e.g. the blue note): labelled blue dot, violet ring if scale too.
      const ringShadow = isScale ? `0 0 0 2px var(--ring-scale)` : undefined;
      dot = (
        <div
          className={`absolute z-[2] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold fretboard-rings ${ACCENT_CLASSES}`}
          style={ringShadow ? { boxShadow: ringShadow } : undefined}
          aria-label={`Blue note ${accentLabel}${isScale ? ' (also scale note)' : ''} on ${stringName} string, ${fretLabel}`}
        >
          {accentLabel}
        </div>
      );
    } else if (isPent) {
      // Standalone dot: pentatonic takes precedence as the visible body color.
      // If scale is also present, add a violet ring around it.
      const ringShadow = isScale ? `0 0 0 2px var(--ring-scale)` : undefined;
      dot = (
        <div
          className="absolute z-[2] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-green-600 dark:border-green-500 bg-green-600/30 dark:bg-green-500/30 fretboard-rings"
          style={ringShadow ? { boxShadow: ringShadow } : undefined}
          aria-label={`Overlay note${isScale ? ' (also scale note)' : ''} on ${stringName} string, ${fretLabel}`}
        />
      );
    } else if (isScale) {
      dot = (
        <div
          className="absolute z-[2] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-violet-600 dark:border-violet-500 bg-violet-500/30 dark:bg-violet-500/30"
          aria-label={`Scale note on ${stringName} string, ${fretLabel}`}
        />
      );
    }

    return (
      <>
        {/* String */}
        <div
          className="absolute top-1/2 left-0 right-0 -translate-y-1/2 pointer-events-none"
          style={{
            height: STRING_HEIGHTS[si],
            background: si >= 3 ? 'var(--string-wound)' : 'var(--string-plain)',
          }}
          aria-hidden="true"
        />

        {(INLAY_ROWS[fi] ?? SINGLE_INLAY_ROWS).includes(si) &&
          (UI_CONSTANTS.FRET_MARKERS as readonly number[]).includes(fi) && (
            <div className="fret-inlay" aria-hidden="true" />
          )}

        {dot}

        {/* Note name overlay */}
        {showNoteNames && shouldShowNoteName(si, fi) && (
          <div
            className="absolute top-0.5 left-0.5 text-xs font-semibold text-gray-600 dark:text-gray-300
                       bg-white/90 dark:bg-gray-800/90 rounded px-1 border border-gray-300 dark:border-gray-600
                       pointer-events-none z-20 leading-tight min-w-[1rem] text-center
                       sm:top-1 sm:left-1"
            aria-label={`Note ${getNoteNameAtFret(si, fi)} on ${stringName} string, ${fretLabel}`}
          >
            {getNoteNameAtFret(si, fi)}
          </div>
        )}
      </>
    );
  };

  // A transparent button over a fret, on top of its dot and note name, when the page lets frets be tapped
  const renderSelectButton = (si: StringIndex, fi: FretNumber, stringName: string) =>
    onFretSelect && (
      <button
        type="button"
        tabIndex={-1}
        onClick={() => onFretSelect(si, fi)}
        className="absolute inset-0 z-30 w-full h-full cursor-pointer rounded hover:bg-gray-900/5 dark:hover:bg-white/10"
        aria-label={`Select ${getNoteNameAtFret(si, fi)}, ${stringName} string ${fi === 0 ? 'open' : `fret ${fi}`}`}
      />
    );

  return (
    <section
      className="bg-gray-50 dark:bg-gray-800/60 ring-1 ring-gray-900/5 dark:ring-white/5 p-6 rounded-xl"
      aria-label="Guitar fretboard"
    >
      <div ref={scrollContainerRef} className="overflow-x-auto">
        <table className="fretboard-grid w-full border-collapse" role="grid" aria-label={ariaLabel}>
          <thead>
            <tr>
              {!leftHanded && <th className="fret-label w-8"></th>}
              {frets.map((fret) => (
                <th key={fret} className="text-center pb-2 relative">
                  {(UI_CONSTANTS.FRET_MARKERS as readonly number[]).includes(fret) && (
                    <div className="text-xs text-gray-400 dark:text-gray-500 font-mono">{fret}</div>
                  )}
                </th>
              ))}
              {leftHanded && <th className="fret-label w-8"></th>}
            </tr>
          </thead>
          <tbody>
            {STRING_NAMES.map((stringName, stringIndex) => {
              const si = stringIndex as StringIndex;
              const label = (
                <th
                  className={`fret-label w-8 ${leftHanded ? 'pl-2' : 'pr-2'} text-center text-sm font-mono text-gray-600 dark:text-gray-300 font-medium`}
                  scope="row"
                  aria-label={`${stringName} string`}
                >
                  <div className="relative">
                    {renderStringLabel(si, stringName)}
                    {renderSelectButton(si, 0, stringName)}
                  </div>
                </th>
              );
              return (
                <tr key={stringIndex} className="string-row">
                  {!leftHanded && label}

                  {frets.map((fret) => (
                    <td
                      key={fret}
                      // `dark` gives the cell's dots and tags their dark-theme colours, since the wood is dark in either theme
                      className={`dark fret-cell relative h-8 border-l-2 first:border-l-0 border-[var(--fret-wire)] ${fret === 1 ? (leftHanded ? NUT_RIGHT : NUT_LEFT) : ''}`}
                      role="gridcell"
                      aria-label={`${stringName} string, fret ${fret}`}
                    >
                      {renderCellInner(si, fret, stringName)}
                      {renderSelectButton(si, fret, stringName)}
                    </td>
                  ))}

                  {leftHanded && label}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// Memoize FretboardDisplay to prevent unnecessary re-renders when props haven't changed
// This is especially important since the component renders 126 cells (6 strings × 21 frets)
export default memo(FretboardDisplay);
