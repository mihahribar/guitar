import type { StringIndex } from '@/shared/types/core';
import type { Inversion, TriadQuality } from '@/shared/types/triads';
import type { VoicingSelection } from '@/shared/types/voicing';

/** String sets are identified by their low string */
export type TriadsState = VoicingSelection<TriadQuality, Inversion, StringIndex>;
