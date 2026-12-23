import { Pressable, Text, View } from 'react-native';
import { type QuizAnswerValue } from '../model/useQuiz';
import { styles } from './styles';

export interface AnswerCardProps {
  answer: QuizAnswerValue;
  disabled: boolean;
  isSelected: boolean;
  onPress: () => void;
}

export const AnswerCard = ({ answer, disabled, isSelected, onPress }: AnswerCardProps) => {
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

export const AnswerBadge = ({ isSelected }: { isSelected: boolean }) => {
  return (
    <View style={[styles.answerBadge, isSelected && styles.answerBadgeSelected]}>
      {isSelected && <Text style={styles.answerBadgeCheck}>✓</Text>}
    </View>
  );
};
