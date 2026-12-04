/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  // Renkler takımın tanıtım sayfasından alındı (burgedag21-hub.github.io/takim-2-site).
  // Koyu tema sayfanın birebir karşılığı; açık tema aynı renk ailesinin aydınlık hâli.
  light: {
    text: '#0F172A',
    background: '#EEF3FA',
    backgroundElement: 'rgba(255, 255, 255, 0.78)',
    backgroundSelected: '#E2E8F0',
    textSecondary: '#475569',
    border: 'rgba(15, 23, 42, 0.08)',
    primary: '#0284C7',
    primaryText: '#0369A1',
    onPrimary: '#FFFFFF',
    primarySoft: 'rgba(14, 165, 233, 0.10)',
    primaryBorder: 'rgba(2, 132, 199, 0.22)',
    accent: '#059669',
    // Bölüm renkleri: Ne yapılır / Ne yapılmaz / 112
    success: '#047857',
    successSoft: 'rgba(16, 185, 129, 0.12)',
    warning: '#B45309',
    warningSoft: 'rgba(245, 158, 11, 0.14)',
    danger: '#BE123C',
    dangerSoft: 'rgba(244, 63, 94, 0.10)',
    // Arka plandaki ışık halkaları ve düğme geçişi
    glow:
      'radial-gradient(circle at 12% 10%, rgba(99, 102, 241, 0.16), transparent 45%), ' +
      'radial-gradient(circle at 88% 18%, rgba(14, 165, 233, 0.16), transparent 42%), ' +
      'radial-gradient(circle at 50% 95%, rgba(16, 185, 129, 0.12), transparent 48%)',
    gradient: 'linear-gradient(135deg, #3B82F6 0%, #06B6D4 100%)',
    buttonShadow: '0px 10px 22px -6px rgba(6, 182, 212, 0.45)',
    panelShadow: '0px 14px 34px -12px rgba(15, 23, 42, 0.18)',
  },
  dark: {
    text: '#F8FAFC',
    background: '#070B14',
    backgroundElement: 'rgba(15, 23, 42, 0.68)',
    backgroundSelected: '#1E293B',
    textSecondary: '#94A3B8',
    border: 'rgba(255, 255, 255, 0.10)',
    primary: '#38BDF8',
    primaryText: '#7DD3FC',
    onPrimary: '#FFFFFF',
    primarySoft: 'rgba(56, 189, 248, 0.12)',
    primaryBorder: 'rgba(125, 211, 252, 0.25)',
    accent: '#6EE7B7',
    success: '#6EE7B7',
    successSoft: 'rgba(16, 185, 129, 0.16)',
    warning: '#FCD34D',
    warningSoft: 'rgba(245, 158, 11, 0.14)',
    danger: '#FDA4AF',
    dangerSoft: 'rgba(244, 63, 94, 0.12)',
    glow:
      'radial-gradient(circle at 12% 10%, rgba(99, 102, 241, 0.25), transparent 42%), ' +
      'radial-gradient(circle at 88% 18%, rgba(14, 165, 233, 0.22), transparent 40%), ' +
      'radial-gradient(circle at 50% 95%, rgba(16, 185, 129, 0.16), transparent 45%)',
    gradient: 'linear-gradient(135deg, #3B82F6 0%, #06B6D4 100%)',
    buttonShadow: '0px 10px 25px -5px rgba(6, 182, 212, 0.45)',
    panelShadow: '0px 24px 60px -18px rgba(0, 0, 0, 0.55)',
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
