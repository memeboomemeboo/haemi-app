import type { VoiceMemoSegment } from '@/entities/family-memory';

export const getVoiceSegmentsDuration = (segments: VoiceMemoSegment[]) => (
  segments.reduce((total, segment) => total + segment.durationSeconds, 0)
);

export const getVoiceSegmentOffset = (segments: VoiceMemoSegment[], segmentIndex: number) => (
  segments
    .slice(0, segmentIndex)
    .reduce((total, segment) => total + segment.durationSeconds, 0)
);

export const getVoicePlaybackTarget = (segments: VoiceMemoSegment[], targetSeconds: number) => {
  const clampedSeconds = Math.max(0, targetSeconds);
  let elapsedSeconds = 0;

  for (let index = 0; index < segments.length; index += 1) {
    const segmentDuration = Math.max(segments[index].durationSeconds, 1);

    if (clampedSeconds <= elapsedSeconds + segmentDuration || index === segments.length - 1) {
      return {
        index,
        offsetSeconds: Math.min(segmentDuration, Math.max(0, clampedSeconds - elapsedSeconds)),
      };
    }

    elapsedSeconds += segmentDuration;
  }

  return {
    index: 0,
    offsetSeconds: 0,
  };
};
