import { segmentClass } from '@/shared/components/voicing/styles';
import type { ChordQuality } from '../types';

interface ChordQualityToggleProps {
  chordQuality: ChordQuality;
  onToggle: (quality: ChordQuality) => void;
}

export default function ChordQualityToggle({ chordQuality, onToggle }: ChordQualityToggleProps) {
  return (
    <div
      className="flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1"
      role="group"
      aria-label="Chord quality"
    >
      <button
        type="button"
        onClick={() => onToggle('major')}
        className={segmentClass(chordQuality === 'major', 'quality')}
        aria-pressed={chordQuality === 'major'}
        aria-label="Select major chord quality"
      >
        Major
      </button>
      <button
        type="button"
        onClick={() => onToggle('minor')}
        className={segmentClass(chordQuality === 'minor', 'minor')}
        aria-pressed={chordQuality === 'minor'}
        aria-label="Select minor chord quality"
      >
        Minor
      </button>
    </div>
  );
}
