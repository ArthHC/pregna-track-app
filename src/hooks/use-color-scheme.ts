import { useColorScheme as useNativeColorScheme } from 'react-native';
import { Colors } from '../constants/theme';

export function useColorScheme() {
  return useNativeColorScheme();
}

/**
 * Hook que retorna as cores baseadas no tema atual do dispositivo
 */
export function useThemeColors() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme ?? 'dark'];
}