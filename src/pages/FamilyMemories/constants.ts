import { RecordingPresets } from 'expo-audio';
import { colors } from '@/shared/constants';

export const ORANGE = colors.primary;

export const ORANGE_LIGHT = '#ffad9c';

export const TEXT = '#3c3e3f';

export const TEXT_MUTED = '#5a5c5d';

export const TEXT_ASSISTIVE = '#76787a';

export const LINE = '#dadbdc';

export const LINE_NORMAL = '#c1c2c3';

export const FILL = '#f7f7f7';

export const VOICE_RECORDING_OPTIONS = {
  ...RecordingPresets.HIGH_QUALITY,
  directory: 'document' as const,
};
