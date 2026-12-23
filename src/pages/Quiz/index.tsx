import { Image } from 'expo-image';
import { useRouter, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Arrow } from '@/shared/ui';
import { useUserContext } from '@/shared/context/UserContext';
import { useAndroidBackHandler } from '@/shared/hooks';

import { COLORS, QUIZ_COMPLETE_IMAGE, QUIZ_FEEDBACK_CORRECT_IMAGE } from './constants';
import { useQuiz } from './model/useQuiz';
import { styles } from './ui/styles';
import { resolveQuestionImage } from './lib/questionImage';
import { PrimaryButton, RetryButton } from './ui/Buttons';
import { ProgressBar } from './ui/ProgressBar';
import { AnswerCard } from './ui/AnswerCard';
import { LanguageAnswer } from './ui/LanguageAnswer';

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
