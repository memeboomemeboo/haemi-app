import { Pressable, Text } from 'react-native';
import { styles } from './styles';

export interface PrimaryButtonProps {
  disabled?: boolean;
  label: string;
  onPress: () => void;
}

export const PrimaryButton = ({ disabled = false, label, onPress }: PrimaryButtonProps) => {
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

export interface RetryButtonProps {
  label: string;
  onPress: () => void;
}

export const RetryButton = ({ label, onPress }: RetryButtonProps) => {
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
