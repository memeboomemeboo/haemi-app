import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { uploadMediaFile } from '@/shared/api';
import { COLORS } from '../constants';
import { styles } from './styles';

export interface LanguageAnswerProps {
  disabled: boolean;
  textAnswer: string;
  onChangeText: (value: string) => void;
  onSubmitText: () => void;
  onSubmitVoice: (mediaRefId: string) => Promise<void>;
}

export const LanguageAnswer = ({
  disabled,
  textAnswer,
  onChangeText,
  onSubmitText,
  onSubmitVoice,
}: LanguageAnswerProps) => {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [inputMode, setInputMode] = useState<'text' | 'voice'>('voice');
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!isRecording) return undefined;
    const startedAt = Date.now();
    const timer = setInterval(() => setRecordingSeconds(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(timer);
  }, [isRecording]);

  useEffect(
    () => () => {
      try {
        if (isRecording) void recorder.stop().catch(() => undefined);
      } catch {
        // native object may already be deallocated on unmount
      }
    },
    [isRecording, recorder],
  );

  const toggleRecording = async () => {
    try {
      if (isRecording) {
        await recorder.stop();
        setRecordedUri(recorder.uri);
        setIsRecording(false);
        await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
        return;
      }

      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('마이크 권한이 필요해요', '음성으로 답하려면 마이크 권한을 허용해주세요.');
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecordingSeconds(0);
      setRecordedUri(null);
      setIsRecording(true);
    } catch {
      setIsRecording(false);
      Alert.alert('녹음할 수 없어요', '잠시 후 다시 시도해주세요.');
    }
  };

  const submitVoice = async () => {
    if (!recordedUri) return;
    try {
      setIsUploading(true);
      const upload = await uploadMediaFile({
        uri: recordedUri,
        mediaType: 'TRAINING_VOICE_ANSWER',
        filename: `training-${Date.now()}.m4a`,
        contentType: 'audio/mp4',
        durationSeconds: Math.max(1, recordingSeconds),
      });
      await onSubmitVoice(upload.mediaRefId);
    } catch {
      Alert.alert('답변을 보내지 못했어요', '잠시 후 다시 시도해주세요.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={styles.languageAnswer}>
      <View style={styles.answerModeTabs}>
        <Pressable
          onPress={() => setInputMode('voice')}
          style={[styles.answerModeTab, inputMode === 'voice' && styles.answerModeTabSelected]}
        >
          <Text style={[styles.answerModeText, inputMode === 'voice' && styles.answerModeTextSelected]}>말로 답하기</Text>
        </Pressable>
        <Pressable
          onPress={() => setInputMode('text')}
          style={[styles.answerModeTab, inputMode === 'text' && styles.answerModeTabSelected]}
        >
          <Text style={[styles.answerModeText, inputMode === 'text' && styles.answerModeTextSelected]}>글로 답하기</Text>
        </Pressable>
      </View>

      {inputMode === 'text' ? (
        <View style={styles.textAnswerContainer}>
          <TextInput
            style={styles.textAnswerInput}
            placeholder="떠오르는 이야기를 적어주세요"
            placeholderTextColor={COLORS.textAssistive}
            value={textAnswer}
            onChangeText={onChangeText}
            editable={!disabled}
            multiline
          />
          <Pressable
            disabled={disabled || textAnswer.trim().length === 0}
            onPress={onSubmitText}
            style={[styles.textSubmitButton, (disabled || !textAnswer.trim()) && styles.primaryButtonDisabled]}
          >
            <Text style={styles.textSubmitButtonText}>답변 기록하기</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.voiceAnswerContainer}>
          <Pressable
            accessibilityLabel={isRecording ? '녹음 멈추기' : '녹음 시작하기'}
            disabled={disabled || isUploading}
            onPress={() => void toggleRecording()}
            style={[styles.recordButton, isRecording && styles.recordButtonActive]}
          >
            <Text style={styles.recordButtonIcon}>{isRecording ? '■' : '🎙️'}</Text>
          </Pressable>
          <Text style={styles.recordStatus}>
            {isRecording ? `${recordingSeconds}초 · 말씀을 듣고 있어요` : recordedUri ? '녹음이 준비됐어요' : '버튼을 눌러 말씀해주세요'}
          </Text>
          {recordedUri && !isRecording && (
            <Pressable disabled={disabled || isUploading} onPress={() => void submitVoice()} style={styles.textSubmitButton}>
              {isUploading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.textSubmitButtonText}>음성 답변 기록하기</Text>}
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
};
