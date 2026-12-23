import { RecordingPresets } from 'expo-audio';
import { colors } from '@/shared/constants';

export const ORANGE = colors.primary;

export const ORANGE_SOFT = '#fed7cd';

export const TEXT = '#3c3e3f';

export const TEXT_MUTED = '#5a5c5d';

export const TEXT_ASSISTIVE = '#76787a';

export const TEXT_PLACEHOLDER = '#b8babc';

export const LINE_NORMAL = '#c1c2c3';

export const UPLOAD_ICON = '#dadbdc';

export const FILL = '#f7f7f7';

export const BUTTON_TEXT = colors.light.label.buttonText;

export const MEMO_MAX_LENGTH = 200;

export const MEMO_MIN_HEIGHT = 132;

export const MEMO_COUNTER_SPACE = 34;

export const MEMO_DEFAULT_LINES = 4;

export const MEMO_CHARS_PER_LINE = 22;

export const MEMO_LINE_HEIGHT = 23;

export const MAX_PHOTO_COUNT = 2;

export const VOICE_RECORDING_OPTIONS = {
  ...RecordingPresets.HIGH_QUALITY,
  directory: 'document' as const,
};
