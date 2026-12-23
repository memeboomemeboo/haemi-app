import { MEMO_CHARS_PER_LINE } from '../constants';

export const formatDuration = (seconds: number) => {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const getMemoLineCount = (value: string) => {
  if (value.length === 0) {
    return 1;
  }

  return value.split('\n').reduce((lineCount, line) => {
    const textLength = Array.from(line).length;
    return lineCount + Math.max(1, Math.ceil(textLength / MEMO_CHARS_PER_LINE));
  }, 0);
};
