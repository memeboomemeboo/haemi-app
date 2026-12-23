import { Image } from 'expo-image';
import { View } from 'react-native';
import { styles } from './styles';

export function PhotoGrid({
  sources,
}: {
  sources: { uri: string }[];
}) {
  return (
    <View style={styles.photoGrid}>
      {sources.map((source, index) => (
        <Image
          key={`${source.uri}-${index}`}
          source={source}
          style={styles.feedPhoto}
          contentFit="cover"
        />
      ))}
    </View>
  );
}
