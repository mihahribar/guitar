/**
 * The selected key's signature on a treble staff, as printed in sheet music,
 * with the signature and the key's notes spelled out beside it
 */

import {
  describeSignature,
  scaleNotes,
  signatureNotes,
  spellNote,
  type MusicalKey,
} from '@/shared/utils/keys';

/** Staff space in SVG units; a staff step (line to space) is half of it */
const SPACE = 10;
const STEP = SPACE / 2;
const TOP_LINE_Y = 20;
const STAFF_LEFT = 4;
const FIRST_ACCIDENTAL_X = 52;
const ACCIDENTAL_GAP = 13;
const WIDTH = FIRST_ACCIDENTAL_X + 7 * ACCIDENTAL_GAP + 12;
const HEIGHT = TOP_LINE_Y * 2 + SPACE * 4;

/**
 * Staff steps below the top line (F5) where each accidental is written, in the
 * order they are added: sharps F5 C5 G5 D5 A4 E5 B4, flats B4 E5 A4 D5 G4 C5 F4
 */
const SHARP_STEPS = [0, 3, -1, 2, 5, 1, 4];
const FLAT_STEPS = [4, 1, 5, 2, 6, 3, 7];

/**
 * Treble clef outline, public domain, from Wikimedia Commons
 * (https://commons.wikimedia.org/wiki/File:GClef.svg). Drawn 15.2 by 40.8
 * units with its curl centred on the G line at about y = 25.
 */
const G_CLEF_PATH =
  'm12.049 3.5296c0.305 3.1263-2.019 5.6563-4.0772 7.7014-0.9349 0.897-0.155 0.148-0.6437 0.594-0.1022-0.479-0.2986-1.731-0.2802-2.11 0.1304-2.6939 2.3198-6.5875 4.2381-8.0236 0.309 0.5767 0.563 0.6231 0.763 1.8382zm0.651 16.142c-1.232-0.906-2.85-1.144-4.3336-0.885-0.1913-1.255-0.3827-2.51-0.574-3.764 2.3506-2.329 4.9066-5.0322 5.0406-8.5394 0.059-2.232-0.276-4.6714-1.678-6.4836-1.7004 0.12823-2.8995 2.156-3.8019 3.4165-1.4889 2.6705-1.1414 5.9169-0.57 8.7965-0.8094 0.952-1.9296 1.743-2.7274 2.734-2.3561 2.308-4.4085 5.43-4.0046 8.878 0.18332 3.334 2.5894 6.434 5.8702 7.227 1.2457 0.315 2.5639 0.346 3.8241 0.099 0.2199 2.25 1.0266 4.629 0.0925 6.813-0.7007 1.598-2.7875 3.004-4.3325 2.192-0.5994-0.316-0.1137-0.051-0.478-0.252 1.0698-0.257 1.9996-1.036 2.26-1.565 0.8378-1.464-0.3998-3.639-2.1554-3.358-2.262 0.046-3.1904 3.14-1.7356 4.685 1.3468 1.52 3.833 1.312 5.4301 0.318 1.8125-1.18 2.0395-3.544 1.8325-5.562-0.07-0.678-0.403-2.67-0.444-3.387 0.697-0.249 0.209-0.059 1.193-0.449 2.66-1.053 4.357-4.259 3.594-7.122-0.318-1.469-1.044-2.914-2.302-3.792zm0.561 5.757c0.214 1.991-1.053 4.321-3.079 4.96-0.136-0.795-0.172-1.011-0.2626-1.475-0.4822-2.46-0.744-4.987-1.116-7.481 1.6246-0.168 3.4576 0.543 4.0226 2.184 0.244 0.577 0.343 1.197 0.435 1.812zm-5.1486 5.196c-2.5441 0.141-4.9995-1.595-5.6343-4.081-0.749-2.153-0.5283-4.63 0.8207-6.504 1.1151-1.702 2.6065-3.105 4.0286-4.543 0.183 1.127 0.366 2.254 0.549 3.382-2.9906 0.782-5.0046 4.725-3.215 7.451 0.5324 0.764 1.9765 2.223 2.7655 1.634-1.102-0.683-2.0033-1.859-1.8095-3.227-0.0821-1.282 1.3699-2.911 2.6513-3.198 0.4384 2.869 0.9413 6.073 1.3797 8.943-0.5054 0.1-1.0211 0.143-1.536 0.143z';
const CLEF_SCALE = 1.75;
const CLEF_CURL_Y = 25;
/** The G line is the second line from the bottom */
const G_LINE_Y = TOP_LINE_Y + 3 * SPACE;

/** Sharp sign centred on (0, 0), one staff space tall between its bars */
function Sharp({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="currentColor" strokeLinecap="round">
      <path d="M-1.6 -9 V8.5 M1.8 -8.5 V9" strokeWidth="1.1" />
      <path d="M-4 -2 L4 -4 M-4 4 L4 2" strokeWidth="2.4" />
    </g>
  );
}

/** Flat sign with its bowl centred on (0, 0) */
function Flat({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="currentColor" fill="none" strokeLinecap="round">
      <path d="M-2.5 -13 V5" strokeWidth="1.2" />
      <path d="M-2.5 5 C3 2 5 -2 3 -3.5 C1 -5 -1 -3 -2.5 -1.5" strokeWidth="1.8" />
    </g>
  );
}

export default function KeySignatureStaff({ musicalKey }: { musicalKey: MusicalKey }) {
  const notes = signatureNotes(musicalKey);
  const steps = musicalKey.fifths > 0 ? SHARP_STEPS : FLAT_STEPS;
  const Accidental = musicalKey.fifths > 0 ? Sharp : Flat;
  const description = describeSignature(musicalKey);

  return (
    <figure className="flex items-center gap-4">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-28 shrink-0 text-gray-800 dark:text-gray-100"
        role="img"
        aria-label={`Key signature: ${description}`}
      >
        {[0, 1, 2, 3, 4].map((line) => (
          <line
            key={line}
            x1={STAFF_LEFT}
            x2={WIDTH - 2}
            y1={TOP_LINE_Y + line * SPACE}
            y2={TOP_LINE_Y + line * SPACE}
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.6"
          />
        ))}
        <path
          d={G_CLEF_PATH}
          fill="currentColor"
          transform={`translate(${STAFF_LEFT + 6} ${G_LINE_Y - CLEF_CURL_Y * CLEF_SCALE}) scale(${CLEF_SCALE})`}
        />
        {notes.map((note, i) => (
          <Accidental
            key={note}
            x={FIRST_ACCIDENTAL_X + i * ACCIDENTAL_GAP}
            y={TOP_LINE_Y + steps[i] * STEP}
          />
        ))}
      </svg>
      <figcaption className="text-sm text-gray-600 dark:text-gray-300">
        <p>{description}</p>
        <p className="mt-1">
          Notes:{' '}
          {scaleNotes(musicalKey).map((note) => {
            const altered = notes.includes(note);
            return (
              <span
                key={note}
                className={`ml-1.5 ${altered ? 'font-semibold text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-gray-100'}`}
              >
                {spellNote(note)}
              </span>
            );
          })}
        </p>
      </figcaption>
    </figure>
  );
}
