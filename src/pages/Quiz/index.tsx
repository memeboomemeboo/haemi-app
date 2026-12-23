import { Image } from 'expo-image';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { useRouter, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Arrow } from '@/shared/ui';
import { uploadMediaFile } from '@/shared/api';
import { useUserContext } from '@/shared/context/UserContext';
import { useAndroidBackHandler } from '@/shared/hooks';

import { COLORS, QUIZ_COMPLETE_IMAGE, QUIZ_FEEDBACK_CORRECT_IMAGE } from './constants';
import { type QuizAnswerValue, useQuiz } from './model/useQuiz';
import { styles } from './ui/styles';

export default function QuizScreen() {
  const router = useRouter();
  const { isHydrating, token } = useUserContext();
  const quizEnabled = Boolean(token) && !isHydrating;
  const {
    answerMode,
    answerOptions,
    answerQuestion,
    answerWithVoice,
    errorMessage,
    feedbackMessage,
    goToNext,
    hasAnswered,
    isSubmitting,
    mode,
    progress,
    progressPercent,
    question,
    retry,
    result,
    selectedAnswer,
    total,
  } = useQuiz({ enabled: quizEnabled });
  const [textAnswer, setTextAnswer] = useState('');

  useEffect(() => {
    if (!isHydrating && !token) {
      router.replace('/' as Href);
    }
  }, [isHydrating, router, token]);

  const handleComplete = () => {
    router.replace('/elder-home' as Href);
  };

  useAndroidBackHandler(
    useCallback(() => {
      router.replace('/elder-home' as Href);
      return true;
    }, [router]),
  );

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <View style={styles.screen}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="이전으로"
              hitSlop={8}
              onPress={() => router.back()}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            >
              <Arrow color={COLORS.text} size={34} style={styles.backIcon} />
              <Text style={styles.headerText}>이전으로</Text>
            </Pressable>
            <Text style={styles.headerText}>퀴즈</Text>
          </View>

          {mode === 'loading' ? (
            <View style={styles.loading}>
              <Text style={styles.loadingText}>문제를 준비하고 있어요...</Text>
            </View>
          ) : mode === 'preparing' ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorTitle}>인지 훈련을 준비하고 있어요</Text>
              <Text style={styles.errorText}>
                {errorMessage ?? '인지 훈련에 필요한 사진 자료를 준비하고 있습니다.'}
              </Text>
              <RetryButton label="다시 확인" onPress={retry} />
            </View>
          ) : mode === 'error' ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorTitle}>인지 훈련을 시작할 수 없어요</Text>
              <Text style={styles.errorText}>
                {errorMessage ?? '잠시 후 다시 시도해주세요.'}
              </Text>
              <RetryButton label="다시 시도" onPress={retry} />
            </View>
          ) : mode === 'active' && question ? (
            <View style={styles.content}>
              <ProgressBar progress={progress} progressPercent={progressPercent} total={total} />

              <View style={styles.quizContent}>
                <View style={styles.questionGroup}>
                  <Text style={styles.questionText}>
                    <Text style={styles.questionPrefix}>Q. </Text>
                    {question.question}
                  </Text>
                  {question.imageKey && (
                    <Image
                      source={resolveQuestionImage(question.imageKey, token)}
                      style={styles.questionImage}
                      contentFit="cover"
                    />
                  )}
                  {question.hint && <Text style={styles.hintText}>💡 {question.hint}</Text>}

                  {answerMode === 'TEXT_OR_VOICE' ? (
                    <LanguageAnswer
                      key={question.id}
                      disabled={hasAnswered || isSubmitting}
                      textAnswer={textAnswer}
                      onChangeText={setTextAnswer}
                      onSubmitText={() => {
                        answerQuestion(textAnswer.trim());
                        setTextAnswer('');
                      }}
                      onSubmitVoice={answerWithVoice}
                    />
                  ) : (
                    <View style={styles.answersRow}>
                      {answerOptions.map((answer, index) => (
                        <AnswerCard
                          key={`${answer}-${index}`}
                          answer={answer}
                          disabled={hasAnswered || isSubmitting}
                          isSelected={selectedAnswer === answer}
                          onPress={() => answerQuestion(answer)}
                        />
                      ))}
                    </View>
                  )}
                </View>

                {hasAnswered && (
                  <View style={styles.feedbackCard}>
                    <Image
                      source={QUIZ_FEEDBACK_CORRECT_IMAGE}
                      style={styles.feedbackImage}
                      contentFit="contain"
                    />
                    <View style={styles.feedbackCopy}>
                      <Text style={styles.feedbackTitle}>답변을 기록했어요</Text>
                      <Text style={styles.feedbackText}>
                        {feedbackMessage ?? '다음 문제로 넘어가볼까요?'}
                      </Text>
                    </View>
                  </View>
                )}
                {errorMessage && <Text style={styles.submitErrorText}>{errorMessage}</Text>}
              </View>

              <PrimaryButton
                label="다음으로"
                disabled={!hasAnswered || isSubmitting}
                onPress={goToNext}
              />
            </View>
          ) : (
            <View style={styles.content}>
              <View style={styles.completeContent}>
                <Image
                  source={QUIZ_COMPLETE_IMAGE}
                  style={styles.completeImage}
                  contentFit="contain"
                />
                <Text style={styles.completeText}>
                  오늘의 <Text style={styles.highlightText}>인지 훈련</Text>을{'\n'}
                  <Text style={styles.highlightText}>완료</Text>하셨어요!
                </Text>
                {(result?.unlockedBadges.length ?? 0) > 0 && (
                  <View style={styles.badgeNotice}>
                    <Text style={styles.badgeEmoji}>🏅</Text>
                    <Text style={styles.badgeNoticeText}>새로운 꾸준함 배지를 받았어요!</Text>
                  </View>
                )}
              </View>

              <PrimaryButton label="홈으로" onPress={handleComplete} />
            </View>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const sampleQuestionImage = require('../../../assets/images/album-sample.png');
const API_ROOT = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? '';

const resolveQuestionImage = (imageKey: string, authToken: string | null) => {
  if (/^https?:\/\//.test(imageKey) || imageKey.startsWith('file')) {
    return { uri: imageKey };
  }

  if (!API_ROOT) {
    return sampleQuestionImage;
  }

  const uri = imageKey.startsWith('/')
    ? `${API_ROOT}${imageKey}`
    : `${API_ROOT}/api/v1/media/${encodeURIComponent(imageKey)}`;

  return authToken ? { uri, headers: { Authorization: `Bearer ${authToken}` } } : { uri };
};

interface LanguageAnswerProps {
  disabled: boolean;
  textAnswer: string;
  onChangeText: (value: string) => void;
  onSubmitText: () => void;
  onSubmitVoice: (mediaRefId: string) => Promise<void>;
}

const LanguageAnswer = ({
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

interface ProgressBarProps {
  progress: number;
  progressPercent: `${number}%`;
  total: number;
}

const ProgressBar = ({ progress, progressPercent, total }: ProgressBarProps) => {
  return (
    <View style={styles.progressRow}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: progressPercent }]} />
      </View>
      <View style={styles.progressLabel}>
        <Text style={styles.progressCurrent}>{progress}</Text>
        <Text style={styles.progressMuted}>/</Text>
        <Text style={styles.progressMuted}>{total}</Text>
      </View>
    </View>
  );
};

interface AnswerCardProps {
  answer: QuizAnswerValue;
  disabled: boolean;
  isSelected: boolean;
  onPress: () => void;
}

const AnswerCard = ({ answer, disabled, isSelected, onPress }: AnswerCardProps) => {
  const isLongAnswer = answer.length > 2;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${answer} 선택`}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.answerCard,
        isSelected && styles.answerCardSelected,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <AnswerBadge isSelected={isSelected} />
      <Text
        numberOfLines={isLongAnswer ? 2 : 1}
        adjustsFontSizeToFit={isLongAnswer}
        style={[styles.answerText, isLongAnswer && styles.answerTextLong]}
      >
        {answer}
      </Text>
    </Pressable>
  );
};

const AnswerBadge = ({ isSelected }: { isSelected: boolean }) => {
  return (
    <View style={[styles.answerBadge, isSelected && styles.answerBadgeSelected]}>
      {isSelected && <Text style={styles.answerBadgeCheck}>✓</Text>}
    </View>
  );
};

interface PrimaryButtonProps {
  disabled?: boolean;
  label: string;
  onPress: () => void;
}

const PrimaryButton = ({ disabled = false, label, onPress }: PrimaryButtonProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        disabled && styles.primaryButtonDisabled,
        pressed && !disabled && styles.primaryButtonPressed,
      ]}
    >
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
};

interface RetryButtonProps {
  label: string;
  onPress: () => void;
}

const RetryButton = ({ label, onPress }: RetryButtonProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.retryButton, pressed && styles.primaryButtonPressed]}
    >
      <Text style={styles.retryButtonText}>{label}</Text>
    </Pressable>
  );
};
