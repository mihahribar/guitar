import { useMemo, useState } from 'react';
import SegmentedSwitch from '@/shared/components/SegmentedSwitch';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { GAME_TYPES, type GameType } from '../utils/findNotes';
import { decodeFindNotes, encodeFindNotes } from '../utils/urlState';
import ChecklistGame from './ChecklistGame';
import FlashGame from './FlashGame';
import WholeNeckGame from './WholeNeckGame';

const GAME_LABELS: Record<GameType, string> = {
  list: 'Checklist',
  neck: 'Whole neck',
  flash: 'Flash',
};

/**
 * Find-the-note practice. The switch picks the game; each game keeps its own
 * round, so switching starts a fresh one. The link keeps the game (`game`) and
 * Flash's round length (`time`, in seconds).
 */
export default function FindNotesPage() {
  const [settings, setSettings] = useState(() =>
    decodeFindNotes(new URLSearchParams(window.location.search))
  );
  useUrlSync(useMemo(() => encodeFindNotes(settings), [settings]));
  const { game, time } = settings;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:p-8">
      <div className="mb-6 flex justify-center">
        <SegmentedSwitch
          ariaLabel="Game"
          value={game}
          onChange={(next) => setSettings((current) => ({ ...current, game: next }))}
          segments={GAME_TYPES.map((value) => ({ value, label: GAME_LABELS[value] }))}
        />
      </div>
      {game === 'list' && <ChecklistGame />}
      {game === 'neck' && <WholeNeckGame />}
      {game === 'flash' && (
        <FlashGame
          time={time}
          onTimeChange={(next) => setSettings((current) => ({ ...current, time: next }))}
        />
      )}
    </div>
  );
}
