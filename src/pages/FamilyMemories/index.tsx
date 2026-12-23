
import { Link, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNavigation, Fab } from '@/shared/ui';
import { HomeHeader } from '@/widgets/HomeHeader';
import { useAndroidBackHandler } from '@/shared/hooks';
import { styles } from './ui/styles';
import { FeedScreen } from './ui/FeedScreen';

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
