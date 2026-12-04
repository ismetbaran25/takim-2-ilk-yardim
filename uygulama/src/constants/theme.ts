/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#111827',
    background: '#F5F7F8',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#5B6470',
    border: '#E3E7EA',
    // Ana renk: sakin, güven veren camgöbeği yeşil
    primary: '#0F766E',
    onPrimary: '#FFFFFF',
    primarySoft: '#D5F5EF',
    // Bölüm renkleri: Ne yapılır / Ne yapılmaz / 112
    success: '#166534',
    successSoft: '#E3F7E9',
    warning: '#92400E',
    warningSoft: '#FDF1D8',
    danger: '#B91C1C',
    dangerSoft: '#FDE4E4',
  },
  dark: {
    text: '#F3F4F6',
    background: '#0B0D10',
    backgroundElement: '#17191D',
    backgroundSelected: '#2E3135',
    textSecondary: '#A4ABB5',
    border: '#2A2E34',
    primary: '#2DD4BF',
    onPrimary: '#042F2E',
    primarySoft: '#123B37',
    success: '#86EFAC',
    successSoft: '#0F2A1A',
    warning: '#FCD34D',
    warningSoft: '#33240A',
    danger: '#FCA5A5',
    dangerSoft: '#3A1214',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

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
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
