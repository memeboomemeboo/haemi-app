/**
 * 민감 값 저장소
 * 개발: AsyncStorage | 프로덕션: SecureStore
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// 프로덕션 빌드에서만 SecureStore import
let SecureStore: typeof import('expo-secure-store') | null = null;
if (!__DEV__) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    SecureStore = require('expo-secure-store');
  } catch {
    console.warn('SecureStore not available');
  }
}

/** value가 null이거나 빈 문자열이면 삭제한다. 저장 실패는 경고만 남긴다. */
export async function setSecureItem(key: string, value: string | null): Promise<void> {
  try {
    if (SecureStore) {
      if (value) await SecureStore.setItemAsync(key, value);
      else await SecureStore.deleteItemAsync(key);
    } else {
      if (value) await AsyncStorage.setItem(key, value);
      else await AsyncStorage.removeItem(key);
    }
  } catch (error) {
    console.warn(`Failed to store ${key}:`, error);
  }
}

export async function getSecureItem(key: string): Promise<string | null> {
  try {
    return SecureStore ? await SecureStore.getItemAsync(key) : await AsyncStorage.getItem(key);
  } catch (error) {
    console.warn(`Failed to retrieve ${key}:`, error);
    return null;
  }
}
