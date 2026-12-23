import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  MoreVertical,
  Close,
  Picture,
  Sent,
} from '@/shared/ui';
import { ORANGE, TEXT_ASSISTIVE, LINE_NORMAL } from '../constants';
import {
  MemoryComment,
  MenuPosition,
  MemoryPhotoDraft,
  MemoryVoiceDraft,
  MemoryFeedItem,
} from '../model/types';
import { styles } from './styles';
import { Avatar } from './Avatar';
import { Reaction } from './Reaction';
import { PhotoGrid } from './PhotoGrid';
import { CommentActionMenu } from './CommentActionMenu';
import { VoiceMemoPlayer } from './VoiceMemoPlayer';
import { EditVoiceMemo } from './EditVoiceMemo';

export function MemoryCard({
  item,
  liked,
  commentsOpen,
  addedComments,
  commentDraft,
  isEditing,
  editDraft,
  editPhotoDraft,
  editVoiceDraft,
  isEditVoiceRecording,
  editingCommentId,
  commentEditDraft,
  editedCommentBodyById,
  removedCommentIds,
  onToggleLike,
  onToggleComments,
  onChangeCommentDraft,
  onSubmitComment,
  onStartEdit,
  onChangeEditDraft,
  onPickEditPhoto,
  onRemoveEditPhoto,
  onToggleEditVoiceRecording,
  onRemoveEditVoice,
  onSaveEdit,
  onCancelEdit,
  onStartEditComment,
  onChangeCommentEditDraft,
  onSaveEditComment,
  onCancelEditComment,
  onDeleteComment,
  onDeleteMemory,
}: {
  item: MemoryFeedItem;
  liked: boolean;
  commentsOpen: boolean;
  addedComments: MemoryComment[];
  commentDraft: string;
  isEditing: boolean;
  editDraft: string;
  editPhotoDraft: MemoryPhotoDraft;
  editVoiceDraft: MemoryVoiceDraft;
  isEditVoiceRecording: boolean;
  editingCommentId: string | null;
  commentEditDraft: string;
  editedCommentBodyById: Record<string, string>;
  removedCommentIds: Record<string, boolean>;
  onToggleLike: () => void;
  onToggleComments: () => void;
  onChangeCommentDraft: (value: string) => void;
  onSubmitComment: () => void;
  onStartEdit: () => void;
  onChangeEditDraft: (value: string) => void;
  onPickEditPhoto: (photoIndex?: number) => void;
  onRemoveEditPhoto: (photoIndex?: number) => void;
  onToggleEditVoiceRecording: () => void;
  onRemoveEditVoice: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onStartEditComment: (comment: MemoryComment) => void;
  onChangeCommentEditDraft: (value: string) => void;
  onSaveEditComment: (commentId: string) => void;
  onCancelEditComment: () => void;
  onDeleteComment: (commentId: string) => void;
  onDeleteMemory: () => void;
}) {
  const actionMenuAnchorRef = useRef<View>(null);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [actionMenuPosition, setActionMenuPosition] = useState<MenuPosition>({ top: 0, left: 0 });
  const likeCount = liked ? item.likeCount + 1 : item.likeCount;
  const displayedPhoto = isEditing
    ? editPhotoDraft
    : { hasPhoto: item.hasPhoto, photoUri: item.photoUri, photoUris: item.photoUris };
  const displayedVoice = isEditing
    ? editVoiceDraft
    : {
        hasVoiceMemo: item.hasVoiceMemo,
        voiceDurationSeconds: item.voiceDurationSeconds,
        voiceUri: item.voiceUri,
        voiceSegments: item.voiceSegments,
      };
  const displayedPhotoUris = displayedPhoto.photoUris;
  const photoSources = displayedPhotoUris.length > 0
    ? displayedPhotoUris.map((photoUri) => ({ uri: photoUri }))
    : displayedPhoto.photoUri
      ? [{ uri: displayedPhoto.photoUri }]
      : [];
  const visibleComments = [
    ...item.comments,
    ...addedComments,
  ]
    .filter((comment) => !removedCommentIds[comment.id])
    .map((comment) => ({
      ...comment,
      body: editedCommentBodyById[comment.id] ?? comment.body,
    }));
  const commentCount = visibleComments.length;
  const closeActionMenu = () => {
    setIsActionMenuOpen(false);
  };

  const toggleActionMenu = () => {
    if (isActionMenuOpen) {
      closeActionMenu();
      return;
    }

    actionMenuAnchorRef.current?.measureInWindow((x, y, width, height) => {
      setActionMenuPosition({
        top: y + height + 8,
        left: x + width - 104,
      });
      setIsActionMenuOpen(true);
    });
  };

  const handleEditInfo = () => {
    closeActionMenu();
    onStartEdit();
  };

  const handleDeleteMemory = () => {
    closeActionMenu();
    onDeleteMemory();
  };

  return (
    <View style={styles.memoryCard}>
      <View style={styles.cardHeader}>
        <View style={styles.author}>
          <Avatar />
          <Text style={styles.authorName}>{item.authorName}</Text>
        </View>
        <View style={styles.cardActions}>
          <Text style={styles.timeText}>{item.timeText}</Text>
          <View ref={actionMenuAnchorRef} collapsable={false}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="추억 정보 수정"
              hitSlop={10}
              style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
              onPress={toggleActionMenu}
            >
              <MoreVertical size={22} color={LINE_NORMAL} />
            </Pressable>
          </View>
        </View>
      </View>

      {isEditing ? (
        <View style={styles.editBox}>
          <TextInput
            accessibilityLabel="추억 내용 수정"
            multiline
            value={editDraft}
            onChangeText={onChangeEditDraft}
            placeholder="가족과 나누고 싶은 추억을 적어주세요"
            placeholderTextColor={LINE_NORMAL}
            style={styles.editInput}
            textAlignVertical="top"
          />
        </View>
      ) : (
        item.body.length > 0 && <Text style={styles.bodyText}>{item.body}</Text>
      )}

      {isEditing ? (
        <EditVoiceMemo
          voiceDraft={displayedVoice}
          isRecording={isEditVoiceRecording}
          onToggleRecording={onToggleEditVoiceRecording}
          onRemoveVoice={onRemoveEditVoice}
        />
      ) : displayedVoice.hasVoiceMemo && (
        <VoiceMemoPlayer
          durationSeconds={displayedVoice.voiceDurationSeconds}
          voiceUri={displayedVoice.voiceUri}
          voiceSegments={displayedVoice.voiceSegments}
        />
      )}

      {isEditing ? (
        <View style={styles.editPhotoSection}>
          <View style={styles.editPhotoRow}>
            {photoSources.length < 2 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="추억 사진 추가"
                style={({ pressed }) => [styles.editPhotoUpload, pressed && styles.pressed]}
                onPress={() => onPickEditPhoto()}
              >
                <Picture size={28} color={LINE_NORMAL} />
                <Text style={styles.editPhotoUploadText}>이미지를 업로드하세요</Text>
                <Text style={styles.editPhotoUploadCountText}>{photoSources.length}/2</Text>
              </Pressable>
            )}
            {photoSources.map((source, index) => (
              <View key={`${source.uri}-${index}`} style={styles.editPhotoFrame}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${index + 1}번 추억 사진 변경`}
                  style={({ pressed }) => [styles.editPhotoTile, pressed && styles.pressed]}
                  onPress={() => onPickEditPhoto(index)}
                >
                  <Image source={source} style={styles.editPhotoImage} contentFit="cover" />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${index + 1}번 추억 사진 삭제`}
                  hitSlop={6}
                  style={styles.editPhotoRemoveButton}
                  onPress={() => onRemoveEditPhoto(index)}
                >
                  <Close size={14} color={TEXT_ASSISTIVE} />
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      ) : (
        photoSources.length > 0 && <PhotoGrid sources={photoSources} />
      )}

      {isEditing && (
        <View style={styles.editActionRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="추억 수정 취소"
            style={({ pressed }) => [styles.editCancelButton, pressed && styles.pressed]}
            onPress={onCancelEdit}
          >
            <Text style={styles.editCancelButtonText}>취소</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="추억 수정 저장"
            style={({ pressed }) => [styles.editSaveButton, pressed && styles.pressed]}
            onPress={onSaveEdit}
          >
            <Text style={styles.editSaveButtonText}>저장</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.reactionRow}>
        <Reaction
          icon="heart"
          label="좋아요"
          count={likeCount}
          active={liked}
          onPress={onToggleLike}
        />
        <Reaction
          icon="comment"
          label="댓글"
          count={commentCount}
          active={commentsOpen}
          onPress={onToggleComments}
        />
      </View>

      {commentsOpen && (
        <>
          <View style={styles.divider} />
          <Text style={styles.commentTitle}>
            {commentCount > 0 ? `${commentCount}개의 댓글` : '아직 댓글이 없어요'}
          </Text>
          {visibleComments.length > 0 && (
            <ScrollView
              nestedScrollEnabled
              style={styles.commentList}
              contentContainerStyle={styles.commentListContent}
              showsVerticalScrollIndicator
            >
              {visibleComments.map((comment) => (
                <View key={comment.id} style={styles.commentBlock}>
                  <View style={styles.commentHeader}>
                    <View style={styles.author}>
                      <Avatar />
                      <View>
                        <Text style={styles.authorName}>{comment.authorName}</Text>
                        <Text style={styles.commentDate}>{comment.date}</Text>
                      </View>
                    </View>
                    <CommentActionMenu
                      onEdit={() => onStartEditComment(comment)}
                      onDelete={() => onDeleteComment(comment.id)}
                    />
                  </View>
                  {editingCommentId === comment.id ? (
                    <View style={styles.commentEditBox}>
                      <TextInput
                        accessibilityLabel="댓글 내용 수정"
                        multiline
                        value={commentEditDraft}
                        onChangeText={onChangeCommentEditDraft}
                        placeholder="댓글을 작성해 보세요."
                        placeholderTextColor={LINE_NORMAL}
                        style={styles.commentEditInput}
                        textAlignVertical="top"
                      />
                      <View style={styles.editActionRow}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="댓글 수정 취소"
                          style={({ pressed }) => [styles.editCancelButton, pressed && styles.pressed]}
                          onPress={onCancelEditComment}
                        >
                          <Text style={styles.editCancelButtonText}>취소</Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="댓글 수정 저장"
                          style={({ pressed }) => [styles.editSaveButton, pressed && styles.pressed]}
                          onPress={() => onSaveEditComment(comment.id)}
                        >
                          <Text style={styles.editSaveButtonText}>저장</Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : (
                    <Text style={styles.bodyText}>{comment.body}</Text>
                  )}
                </View>
              ))}
            </ScrollView>
          )}
          <View style={styles.commentInput}>
            <TextInput
              accessibilityLabel="댓글 입력"
              value={commentDraft}
              onChangeText={onChangeCommentDraft}
              onSubmitEditing={onSubmitComment}
              placeholder="댓글을 작성해 보세요."
              placeholderTextColor={LINE_NORMAL}
              returnKeyType="send"
              style={styles.commentTextInput}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="댓글 등록"
              hitSlop={8}
              style={({ pressed }) => [styles.commentSendButton, pressed && styles.pressed]}
              onPress={onSubmitComment}
            >
              <Sent size={22} color={ORANGE} />
            </Pressable>
          </View>
        </>
      )}
      <Modal transparent visible={isActionMenuOpen} animationType="none" onRequestClose={closeActionMenu}>
        <View style={styles.actionMenuLayer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="추억 메뉴 닫기"
            style={styles.actionMenuBackdrop}
            onPress={closeActionMenu}
          />
          <View style={[styles.actionMenu, actionMenuPosition]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="추억 수정"
              style={({ hovered, pressed }) => [
                styles.actionMenuItem,
                styles.actionMenuEditItem,
                hovered && styles.actionMenuHoveredItem,
                pressed && styles.pressed,
              ]}
              onPress={handleEditInfo}
            >
              <Text style={styles.actionMenuText}>수정</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="추억 삭제"
              style={({ hovered, pressed }) => [
                styles.actionMenuItem,
                hovered && styles.actionMenuHoveredItem,
                pressed && styles.pressed,
              ]}
              onPress={handleDeleteMemory}
            >
              <Text style={styles.actionMenuText}>삭제</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
