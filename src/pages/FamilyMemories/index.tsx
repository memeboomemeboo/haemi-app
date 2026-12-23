import { requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import * as ImagePicker from 'expo-image-picker';
import { Link, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  ScrollView,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  removeFamilyMemoryItem,
  updateFamilyMemoryItem,
  useFamilyMemoryItems,
  fetchFamilyMemoryItems,
} from '@/entities/family-memory';
import { BottomNavigation, Fab } from '@/shared/ui';
import { HomeHeader } from '@/widgets/HomeHeader';
import { useUserContext } from '@/shared/context/UserContext';
import { useAndroidBackHandler } from '@/shared/hooks';
import { ORANGE, VOICE_RECORDING_OPTIONS } from './constants';
import {
  MemoryComment,
  MemoryPhotoDraft,
  MemoryVoiceDraft,
  MemoryFeedItem,
} from './model/types';
import { mapRegisteredMemory } from './lib/feed';
import { styles } from './ui/styles';
import { EmptyMemoryState } from './ui/EmptyMemoryState';
import { MemoryCard } from './ui/MemoryCard';

export default function FamilyMemoriesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  useAndroidBackHandler(
    useCallback(() => {
      router.replace('/');
      return true;
    }, [router]),
  );

  return (
    <View style={styles.container}>
      <View style={[styles.fixedTop, { paddingTop: Math.max(insets.top, 20) }]}>
        <HomeHeader style={styles.header} />
      </View>

      <FeedScreen />

      <Link href="/memory-register" asChild>
        <Fab
          accessibilityLabel="추억 등록"
          style={styles.fab}
        />
      </Link>

      <BottomNavigation activeTab="Album" />
    </View>
  );
}

function FeedScreen() {
  const { group } = useUserContext();
  const editVoiceRecorder = useAudioRecorder(VOICE_RECORDING_OPTIONS);
  const registeredMemories = useFamilyMemoryItems();
  const [isLoadingFeed, setIsLoadingFeed] = useState(false);
  const editVoiceRecordingStartedAtRef = useRef<number | null>(null);

  // 앨범 데이터 로드
  useEffect(() => {
    const loadMemories = async () => {
      if (!group?.groupId) return;

      setIsLoadingFeed(true);
      try {
        // TODO: groupId를 albumId로 사용 (실제로는 API에서 groupId로 albumId를 조회해야 함)
        await fetchFamilyMemoryItems(group.groupId);
      } catch {
        Alert.alert('추억을 불러오지 못했어요', '잠시 후 다시 시도해주세요.');
      } finally {
        setIsLoadingFeed(false);
      }
    };

    loadMemories();
  }, [group?.groupId]);
  const [removedMemoryIds, setRemovedMemoryIds] = useState<Record<string, boolean>>({});
  const [likedById, setLikedById] = useState<Record<string, boolean>>({});
  const [commentOpenById, setCommentOpenById] = useState<Record<string, boolean>>({});
  const [commentDraftById, setCommentDraftById] = useState<Record<string, string>>({});
  const [addedCommentsById, setAddedCommentsById] = useState<Record<string, MemoryComment[]>>({});
  const [editedBodyById, setEditedBodyById] = useState<Record<string, string>>({});
  const [editedPhotoById, setEditedPhotoById] = useState<Record<string, MemoryPhotoDraft>>({});
  const [editedVoiceById, setEditedVoiceById] = useState<Record<string, MemoryVoiceDraft>>({});
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editPhotoDraft, setEditPhotoDraft] = useState<MemoryPhotoDraft>({
    hasPhoto: false,
    photoUri: null,
    photoUris: [],
  });
  const [editVoiceDraft, setEditVoiceDraft] = useState<MemoryVoiceDraft>({
    hasVoiceMemo: false,
    voiceDurationSeconds: 0,
    voiceUri: null,
    voiceSegments: [],
  });
  const [editVoiceRecordingStartedAt, setEditVoiceRecordingStartedAt] = useState<number | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [commentEditDraft, setCommentEditDraft] = useState('');
  const [editedCommentBodyById, setEditedCommentBodyById] = useState<Record<string, string>>({});
  const [removedCommentIds, setRemovedCommentIds] = useState<Record<string, boolean>>({});
  const visibleItems = registeredMemories
    .map(mapRegisteredMemory)
    .filter((item) => !removedMemoryIds[item.id])
    .map((item) => ({
      ...item,
      body: editedBodyById[item.id] ?? item.body,
      ...(editedPhotoById[item.id] ?? {}),
      ...(editedVoiceById[item.id] ?? {}),
    }));

  useEffect(() => {
    if (editVoiceRecordingStartedAt === null) {
      return undefined;
    }

    const timerId = setInterval(() => {
      setEditVoiceDraft((current) => ({
        hasVoiceMemo: true,
        voiceUri: current.voiceUri,
        voiceSegments: current.voiceSegments,
        voiceDurationSeconds: Math.max(1, (Date.now() - editVoiceRecordingStartedAt) / 1000),
      }));
    }, 100);

    return () => clearInterval(timerId);
  }, [editVoiceRecordingStartedAt]);

  const toggleLike = (id: string) => {
    setLikedById((current) => ({ ...current, [id]: !current[id] }));
  };

  const toggleComments = (id: string) => {
    setCommentOpenById((current) => ({ ...current, [id]: !current[id] }));
  };

  const changeCommentDraft = (id: string, value: string) => {
    setCommentDraftById((current) => ({ ...current, [id]: value }));
  };

  const submitComment = (id: string) => {
    const body = commentDraftById[id]?.trim();

    if (!body) {
      return;
    }

    setAddedCommentsById((current) => ({
      ...current,
      [id]: [
        ...(current[id] ?? []),
        {
          id: `comment-${id}-${Date.now()}`,
          authorName: '나',
          date: '오늘',
          body,
        },
      ],
    }));
    setCommentDraftById((current) => ({ ...current, [id]: '' }));
    setCommentOpenById((current) => ({ ...current, [id]: true }));
  };

  const startEditComment = (comment: MemoryComment) => {
    setEditingCommentId(comment.id);
    setCommentEditDraft(comment.body);
  };

  const cancelEditComment = () => {
    setEditingCommentId(null);
    setCommentEditDraft('');
  };

  const discardActiveEditVoiceRecording = () => {
    if (!editVoiceRecorder.isRecording) {
      return;
    }

    void editVoiceRecorder.stop().catch(() => undefined);
    void setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    }).catch(() => undefined);
  };

  const saveEditComment = (commentId: string) => {
    const nextBody = commentEditDraft.trim();

    if (!nextBody) {
      Alert.alert('댓글 내용을 입력해주세요');
      return;
    }

    setEditedCommentBodyById((current) => ({ ...current, [commentId]: nextBody }));
    cancelEditComment();
  };

  const deleteComment = (commentId: string) => {
    setRemovedCommentIds((current) => ({ ...current, [commentId]: true }));

    if (editingCommentId === commentId) {
      cancelEditComment();
    }
  };

  const startEdit = (item: MemoryFeedItem) => {
    discardActiveEditVoiceRecording();
    setEditingMemoryId(item.id);
    setEditDraft(item.body);
    setEditPhotoDraft({
      hasPhoto: item.hasPhoto,
      photoUri: item.photoUri,
      photoUris: item.photoUris,
    });
    setEditVoiceDraft({
      hasVoiceMemo: item.hasVoiceMemo,
      voiceDurationSeconds: item.voiceDurationSeconds,
      voiceUri: item.voiceUri,
      voiceSegments: item.voiceSegments,
    });
    setEditVoiceRecordingStartedAt(null);
    editVoiceRecordingStartedAtRef.current = null;
  };

  const cancelEdit = () => {
    discardActiveEditVoiceRecording();
    setEditingMemoryId(null);
    setEditDraft('');
    setEditPhotoDraft({ hasPhoto: false, photoUri: null, photoUris: [] });
    setEditVoiceDraft({
      hasVoiceMemo: false,
      voiceDurationSeconds: 0,
      voiceUri: null,
      voiceSegments: [],
    });
    setEditVoiceRecordingStartedAt(null);
    editVoiceRecordingStartedAtRef.current = null;
  };

  const pickEditPhoto = async (photoIndex?: number) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('권한이 필요해요', '사진을 선택하려면 갤러리 접근 권한을 허용해주세요.');
        return;
      }

      const currentPhotoUris = editPhotoDraft.photoUris.length > 0
        ? editPhotoDraft.photoUris
        : editPhotoDraft.photoUri
          ? [editPhotoDraft.photoUri]
          : [];
      const remainingPhotoCount = Math.max(1, 2 - currentPhotoUris.length);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: photoIndex === undefined,
        selectionLimit: photoIndex === undefined ? remainingPhotoCount : 1,
        quality: 0.9,
      });

      if (!result.canceled) {
        const nextPhotoUris = result.assets
          .map((asset) => asset.uri)
          .filter(Boolean)
          .slice(0, 2);

        if (photoIndex === undefined) {
          const normalizedPhotoUris = [...currentPhotoUris, ...nextPhotoUris].slice(0, 2);

          setEditPhotoDraft({
            hasPhoto: normalizedPhotoUris.length > 0,
            photoUri: normalizedPhotoUris[0] ?? null,
            photoUris: normalizedPhotoUris,
          });
          return;
        }

        const selectedPhotoUri = nextPhotoUris[0];

        if (!selectedPhotoUri) {
          return;
        }

        setEditPhotoDraft((current) => {
          const currentPhotoUris = current.photoUris.length > 0
            ? current.photoUris
            : current.photoUri
              ? [current.photoUri]
              : [];
          const nextPhotoUriList = [...currentPhotoUris];

          nextPhotoUriList[photoIndex] = selectedPhotoUri;

          const normalizedPhotoUris = nextPhotoUriList.filter(Boolean).slice(0, 2);

          return {
            hasPhoto: normalizedPhotoUris.length > 0,
            photoUri: normalizedPhotoUris[0] ?? null,
            photoUris: normalizedPhotoUris,
          };
        });
      }
    } catch {
      Alert.alert('사진을 불러오지 못했어요', '잠시 후 다시 시도해주세요.');
    }
  };

  const removeEditPhoto = (photoIndex?: number) => {
    if (photoIndex === undefined) {
      setEditPhotoDraft({ hasPhoto: false, photoUri: null, photoUris: [] });
      return;
    }

    setEditPhotoDraft((current) => {
      const currentPhotoUris = current.photoUris.length > 0
        ? current.photoUris
        : current.photoUri
          ? [current.photoUri]
          : [];
      const normalizedPhotoUris = currentPhotoUris
        .filter((_, index) => index !== photoIndex)
        .slice(0, 2);

      return {
        hasPhoto: normalizedPhotoUris.length > 0,
        photoUri: normalizedPhotoUris[0] ?? null,
        photoUris: normalizedPhotoUris,
      };
    });
  };

  const ensureEditRecordingPermission = async () => {
    const permission = await requestRecordingPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('권한이 필요해요', '음성 메모를 녹음하려면 마이크 권한을 허용해주세요.');
      return false;
    }

    return true;
  };

  const startEditVoiceRecording = async () => {
    const hasPermission = await ensureEditRecordingPermission();

    if (!hasPermission) {
      return;
    }

    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
    });
    await editVoiceRecorder.prepareToRecordAsync(VOICE_RECORDING_OPTIONS);
    editVoiceRecorder.record();

    const startedAt = Date.now();

    editVoiceRecordingStartedAtRef.current = startedAt;
    setEditVoiceDraft({
      hasVoiceMemo: true,
      voiceDurationSeconds: 0,
      voiceUri: null,
      voiceSegments: [],
    });
    setEditVoiceRecordingStartedAt(startedAt);
  };

  const stopEditVoiceRecording = async () => {
    const segmentStartedAt = editVoiceRecordingStartedAtRef.current ?? Date.now();

    await editVoiceRecorder.stop();

    const recordedUri = editVoiceRecorder.uri;
    const segmentDurationSeconds = Math.max(
      1,
      editVoiceRecorder.currentTime,
      (Date.now() - segmentStartedAt) / 1000,
    );

    if (!recordedUri) {
      throw new Error('Recording URI is empty.');
    }

    const nextSegment = {
      uri: recordedUri,
      durationSeconds: segmentDurationSeconds,
    };

    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    });

    setEditVoiceDraft({
      hasVoiceMemo: true,
      voiceDurationSeconds: Math.max(1, Math.round(segmentDurationSeconds)),
      voiceUri: recordedUri,
      voiceSegments: [nextSegment],
    });
    setEditVoiceRecordingStartedAt(null);
    editVoiceRecordingStartedAtRef.current = null;
  };

  const toggleEditVoiceRecording = async () => {
    if (editVoiceRecordingStartedAt !== null) {
      try {
        await stopEditVoiceRecording();
      } catch {
        Alert.alert('녹음을 저장하지 못했어요', '잠시 후 다시 시도해주세요.');
      }
      return;
    }

    try {
      await startEditVoiceRecording();
    } catch {
      Alert.alert('녹음을 시작하지 못했어요', '잠시 후 다시 시도해주세요.');
    }
  };

  const removeEditVoice = () => {
    discardActiveEditVoiceRecording();
    setEditVoiceRecordingStartedAt(null);
    editVoiceRecordingStartedAtRef.current = null;
    setEditVoiceDraft({
      hasVoiceMemo: false,
      voiceDurationSeconds: 0,
      voiceUri: null,
      voiceSegments: [],
    });
  };

  const saveEdit = async (item: MemoryFeedItem) => {
    if (!group?.groupId) return;

    const nextBody = editDraft.trim();
    const nextVoiceDraft = {
      hasVoiceMemo: editVoiceDraft.hasVoiceMemo,
      voiceDurationSeconds: editVoiceDraft.hasVoiceMemo
        ? Math.max(1, Math.round(editVoiceDraft.voiceDurationSeconds))
        : 0,
      voiceUri: editVoiceDraft.hasVoiceMemo ? editVoiceDraft.voiceUri : null,
      voiceSegments: editVoiceDraft.hasVoiceMemo ? editVoiceDraft.voiceSegments : [],
    };

    if (!nextBody && !editPhotoDraft.hasPhoto && !nextVoiceDraft.hasVoiceMemo) {
      Alert.alert('추억 내용을 입력해주세요');
      return;
    }

    try {
      await updateFamilyMemoryItem(
        group.groupId,
        item.id,
        group.members?.[0]?.memberId || 'unknown',
        '나',
        group.members?.[0]?.relation || '친구',
        {
          memo: nextBody,
          hasPhoto: editPhotoDraft.hasPhoto,
          photoUri: editPhotoDraft.photoUri,
          photoUris: editPhotoDraft.photoUris,
          hasVoiceMemo: nextVoiceDraft.hasVoiceMemo,
          voiceDurationSeconds: nextVoiceDraft.voiceDurationSeconds,
          voiceUri: nextVoiceDraft.voiceUri,
          voiceSegments: nextVoiceDraft.voiceSegments,
        }
      );
      setEditedBodyById((current) => ({ ...current, [item.id]: nextBody }));
      setEditedPhotoById((current) => ({ ...current, [item.id]: editPhotoDraft }));
      setEditedVoiceById((current) => ({ ...current, [item.id]: nextVoiceDraft }));
      cancelEdit();
    } catch {
      Alert.alert('수정 실패', '추억을 수정하지 못했어요. 다시 시도해주세요.');
    }
  };

  const deleteMemory = async (id: string) => {
    if (!group?.groupId) return;
    try {
      await removeFamilyMemoryItem(group.groupId, id);
      setRemovedMemoryIds((current) => ({ ...current, [id]: true }));
    } catch {
      Alert.alert('삭제 실패', '추억을 삭제하지 못했어요. 다시 시도해주세요.');
    }
    setLikedById((current) => {
      const { [id]: _deletedLike, ...next } = current;
      return next;
    });
    setCommentOpenById((current) => {
      const { [id]: _deletedOpen, ...next } = current;
      return next;
    });
    setCommentDraftById((current) => {
      const { [id]: _deletedDraft, ...next } = current;
      return next;
    });
    setAddedCommentsById((current) => {
      const { [id]: _deletedComments, ...next } = current;
      return next;
    });
    setRemovedCommentIds((current) => {
      const next = { ...current };
      visibleItems.find((item) => item.id === id)?.comments.forEach((comment) => {
        delete next[comment.id];
      });
      return next;
    });
    if (editingMemoryId === id) {
      cancelEdit();
    }
  };

  if (isLoadingFeed) {
    return (
      <View style={[styles.scroll, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={ORANGE} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.feedContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>가족 추억</Text>
      {visibleItems.length === 0 ? (
        <EmptyMemoryState />
      ) : (
        visibleItems.map((item) => (
          <MemoryCard
            key={item.id}
            item={item}
            liked={likedById[item.id] ?? item.liked}
            commentsOpen={commentOpenById[item.id] ?? false}
            addedComments={addedCommentsById[item.id] ?? []}
            commentDraft={commentDraftById[item.id] ?? ''}
            isEditing={editingMemoryId === item.id}
            editDraft={editingMemoryId === item.id ? editDraft : ''}
            editPhotoDraft={editingMemoryId === item.id ? editPhotoDraft : {
              hasPhoto: item.hasPhoto,
              photoUri: item.photoUri,
              photoUris: item.photoUris,
            }}
            editVoiceDraft={editingMemoryId === item.id ? editVoiceDraft : {
              hasVoiceMemo: item.hasVoiceMemo,
              voiceDurationSeconds: item.voiceDurationSeconds,
              voiceUri: item.voiceUri,
              voiceSegments: item.voiceSegments,
            }}
            isEditVoiceRecording={editingMemoryId === item.id && editVoiceRecordingStartedAt !== null}
            editingCommentId={editingCommentId}
            commentEditDraft={commentEditDraft}
            editedCommentBodyById={editedCommentBodyById}
            removedCommentIds={removedCommentIds}
            onToggleLike={() => toggleLike(item.id)}
            onToggleComments={() => toggleComments(item.id)}
            onChangeCommentDraft={(value) => changeCommentDraft(item.id, value)}
            onSubmitComment={() => submitComment(item.id)}
            onStartEdit={() => startEdit(item)}
            onChangeEditDraft={setEditDraft}
            onPickEditPhoto={pickEditPhoto}
            onRemoveEditPhoto={removeEditPhoto}
            onToggleEditVoiceRecording={toggleEditVoiceRecording}
            onRemoveEditVoice={removeEditVoice}
            onSaveEdit={() => saveEdit(item)}
            onCancelEdit={cancelEdit}
            onStartEditComment={startEditComment}
            onChangeCommentEditDraft={setCommentEditDraft}
            onSaveEditComment={saveEditComment}
            onCancelEditComment={cancelEditComment}
            onDeleteComment={deleteComment}
            onDeleteMemory={() => deleteMemory(item.id)}
          />
        ))
      )}
    </ScrollView>
  );
}
