/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { ColorSchemeName, Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#272828',
    background: '#FFFFFF',
    backgroundItems: '#FFFFFF',
    border: '#374151',
    primary: '#e91e63',
    secondary: '#4A90E2',
  },
  dark: {
    text: '#F2F3F4',
    background: '#121212',
    backgroundItems: '#121212',
    border: '#7e858fff',
    primary: '#e91e63',
    secondary: '#5DADE2',
  },
};

/**
 * Função utilitária para obter as cores baseadas no tema
 */
export const getColorsForTheme = (colorScheme: ColorSchemeName) => {
  return Colors[colorScheme ?? 'light'];
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
