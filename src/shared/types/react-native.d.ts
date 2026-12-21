import 'react-native';

declare module 'react-native' {
  interface PressableStateCallbackType {
    /** react-native-web에서만 전달된다 */
    hovered?: boolean;
  }
}
