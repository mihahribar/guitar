import type { Inversion, SeventhQuality, StringSetId } from '@/shared/types/sevenths';
import type { VoicingSelection } from '@/shared/types/voicing';

export type SeventhsState = VoicingSelection<SeventhQuality, Inversion, StringSetId>;
