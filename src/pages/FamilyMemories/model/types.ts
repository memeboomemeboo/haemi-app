import type { VoiceMemoSegment } from '@/entities/family-memory';

export type MemoryComment = {
  id: string;
  authorName: string;
  date: string;
  body: string;
};

export type MenuPosition = {
  top: number;
  left: number;
};

export type MemoryPhotoDraft = {
  hasPhoto: boolean;
  photoUri: string | null;
  photoUris: string[];
};

export type MemoryVoiceDraft = {
  hasVoiceMemo: boolean;
  voiceDurationSeconds: number;
  voiceUri: string | null;
  voiceSegments: VoiceMemoSegment[];
};

export type MemoryFeedItem = {
  id: string;
  authorName: string;
  timeText: string;
  body: string;
  hasPhoto: boolean;
  photoUri: string | null;
  photoUris: string[];
  hasVoiceMemo: boolean;
  voiceDurationSeconds: number;
  voiceUri: string | null;
  voiceSegments: VoiceMemoSegment[];
  liked: boolean;
  comments: MemoryComment[];
  likeCount: number;
};
