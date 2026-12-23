import { Pressable, Text, View } from 'react-native';
import { MemoryVoiceDraft } from '../model/types';
import { formatVoiceDuration } from '../lib/voice';
import { styles } from './styles';
import { VoiceMemoPlayer } from './VoiceMemoPlayer';

export function EditVoiceMemo({
  voiceDraft,
  isRecording,
  onToggleRecording,
  onRemoveVoice,
}: {
  voiceDraft: MemoryVoiceDraft;
  isRecording: boolean;
  onToggleRecording: () => void;
  onRemoveVoice: () => void;
}) {
  const hasVoiceMemo = voiceDraft.hasVoiceMemo && voiceDraft.voiceDurationSeconds > 0;

  return (
    <View style={styles.editVoiceSection}>
      <View style={styles.editVoiceContent}>
        {isRecording ? (
          <View style={styles.editVoiceRecordingBox}>
            <View style={styles.editVoiceRecordingDot} />
            <Text style={styles.editVoiceRecordingText}>
              {formatVoiceDuration(voiceDraft.voiceDurationSeconds)}
            </Text>
          </View>
        ) : hasVoiceMemo ? (
          <VoiceMemoPlayer
            durationSeconds={voiceDraft.voiceDurationSeconds}
            voiceUri={voiceDraft.voiceUri}
            voiceSegments={voiceDraft.voiceSegments}
          />
        ) : (
          <View style={styles.editVoiceEmptyBox}>
            <Text style={styles.editVoiceEmptyText}>녹음을 추가하세요</Text>
          </View>
        )}
      </View>
      <View style={styles.editVoiceActionRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isRecording ? '음성 녹음 정지' : hasVoiceMemo ? '음성 다시 녹음' : '음성 녹음 추가'}
          style={({ pressed }) => [styles.editVoicePrimaryButton, pressed && styles.pressed]}
          onPress={onToggleRecording}
        >
          <Text style={styles.editVoicePrimaryButtonText}>
            {isRecording ? '정지' : hasVoiceMemo ? '재녹음' : '녹음'}
          </Text>
        </Pressable>
        {(hasVoiceMemo || isRecording) && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="음성 녹음 삭제"
            style={({ pressed }) => [styles.editVoiceSecondaryButton, pressed && styles.pressed]}
            onPress={onRemoveVoice}
          >
            <Text style={styles.editVoiceSecondaryButtonText}>삭제</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
