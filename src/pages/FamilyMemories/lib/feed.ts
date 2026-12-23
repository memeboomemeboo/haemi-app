import type { FamilyMemoryItem } from '@/entities/family-memory';
import { MemoryFeedItem } from '../model/types';

export function formatRegisteredTime(createdAt: string) {
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000));

  if (elapsedSeconds < 60) {
    return '방금전';
  }

  const elapsedMinutes = Math.floor(elapsedSeconds / 60);

  if (elapsedMinutes < 60) {
    return `${elapsedMinutes}분전`;
  }

  const elapsedHours = Math.floor(elapsedMinutes / 60);

  if (elapsedHours < 24) {
    return `${elapsedHours}시간전`;
  }

  return `${Math.floor(elapsedHours / 24)}일전`;
}

export function mapRegisteredMemory(memory: FamilyMemoryItem): MemoryFeedItem {
  return {
    id: memory.id,
    authorName: memory.authorName,
    timeText: formatRegisteredTime(memory.createdAt),
    body: memory.memo,
    hasPhoto: memory.hasPhoto,
    photoUri: memory.photoUri,
    photoUris: memory.photoUris,
    hasVoiceMemo: memory.hasVoiceMemo,
    voiceDurationSeconds: memory.voiceDurationSeconds,
    voiceUri: memory.voiceUri,
    voiceSegments: memory.voiceSegments,
    liked: false,
    comments: [],
    likeCount: 0,
  };
}
