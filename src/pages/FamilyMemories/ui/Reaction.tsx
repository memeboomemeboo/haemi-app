import { Pressable, Text } from 'react-native';
import { Comment, HeartFilled, HeartOutline } from '@/shared/ui';
import { ORANGE, LINE } from '../constants';
import { styles } from './styles';

export function Reaction({
  icon,
  label,
  count,
  active = false,
  onPress,
}: {
  icon: 'heart' | 'comment';
  label: string;
  count: number;
  active?: boolean;
  onPress: () => void;
}) {
  const color = icon === 'heart' && active ? '#f90606' : active ? ORANGE : LINE;
  const IconComponent = icon === 'heart' ? (active ? HeartFilled : HeartOutline) : Comment;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${active ? '끄기' : '켜기'}`}
      hitSlop={8}
      style={({ pressed }) => [styles.reaction, pressed && styles.pressed]}
      onPress={onPress}
    >
      <IconComponent size={icon === 'heart' ? 24 : 23} color={color} />
      <Text style={styles.reactionText}>{label}</Text>
      <Text style={styles.reactionText}>{count}</Text>
    </Pressable>
  );
}
