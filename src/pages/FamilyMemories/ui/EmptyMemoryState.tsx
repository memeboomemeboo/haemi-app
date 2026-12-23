import { Text, View } from 'react-native';
import { Picture } from '@/shared/ui';
import { ORANGE_LIGHT } from '../constants';
import { styles } from './styles';

export function EmptyMemoryState() {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconBox}>
        <Picture size={64} color={ORANGE_LIGHT} />
      </View>
      <Text style={styles.emptyTitle}>아직 등록된 사진이 없어요</Text>
      <Text style={styles.emptyDescription}>어르신께 추억을 전달드려보세요!</Text>
    </View>
  );
}
