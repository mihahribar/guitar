import { useMemo, useState } from 'react';
import { useUrlSync } from '@/shared/hooks/useUrlSync';
import { decodeKey, encodeKey, type MusicalKey } from '@/shared/utils/keys';

/** The selected key, read from the link once and written back as it changes */
export function useFifthsState() {
  const [musicalKey, setMusicalKey] = useState<MusicalKey>(() =>
    decodeKey(new URLSearchParams(window.location.search))
  );
  useUrlSync(useMemo(() => encodeKey(musicalKey), [musicalKey]));
  return { musicalKey, setMusicalKey };
}
