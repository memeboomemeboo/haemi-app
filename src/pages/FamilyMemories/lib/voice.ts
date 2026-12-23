import type { VoiceMemoSegment } from '@/entities/family-memory';

export function formatVoiceDuration(seconds: number) {
  const totalSeconds = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export const getVoiceSegmentsDuration = (segments: VoiceMemoSegment[]) => (
  segments.reduce((total, segment) => total + segment.durationSeconds, 0)
);

export const getVoiceSegmentOffset = (segments: VoiceMemoSegment[], segmentIndex: number) => (
  segments
    .slice(0, segmentIndex)
    .reduce((total, segment) => total + segment.durationSeconds, 0)
);

export const getPlayableVoiceSegments = ({
  voiceSegments,
  voiceUri,
  voiceDurationSeconds,
}: {
  voiceSegments?: VoiceMemoSegment[];
  voiceUri?: string | null;
  voiceDurationSeconds: number;
}) => {
  if (voiceSegments && voiceSegments.length > 0) {
    return voiceSegments;
  }

  if (!voiceUri) {
    return [];
  }

  return [{
    uri: voiceUri,
    durationSeconds: Math.max(1, voiceDurationSeconds),
  }];
};
