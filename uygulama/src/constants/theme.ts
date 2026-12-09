/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

// İlk yardım teması "Acil Kırmızı": beyaz zemin, kırmızı giriş bloğu, koyu kırmızı başlık çubuğu.
// Koyu mod telefonun ayarına göre değil, uygulamadaki Ayarlar → "Koyu mod" anahtarına göre açılır.
const BeyazKirmizi = {
  text: '#1F2937',
  background: '#FFF6F6',
  backgroundElement: '#FFFFFF',
  backgroundSelected: '#FDE2E2',
  textSecondary: '#6B7280',
  border: 'rgba(220, 38, 38, 0.14)',
  // Ana renk: ilk yardım kırmızısı
  primary: '#DC2626',
  primaryText: '#B91C1C',
  onPrimary: '#FFFFFF',
  primarySoft: 'rgba(220, 38, 38, 0.08)',
  primaryBorder: 'rgba(220, 38, 38, 0.24)',
  accent: '#DC2626',
  // Bölüm renkleri: Ne yapılır / Ne yapılmaz / 112
  success: '#15803D',
  successSoft: 'rgba(22, 163, 74, 0.09)',
  warning: '#B45309',
  warningSoft: 'rgba(245, 158, 11, 0.12)',
  danger: '#991B1B',
  dangerSoft: 'rgba(220, 38, 38, 0.10)',
  // Arka plandaki hafif kırmızı ışık, kırmızı geçişli düğme ve gölgeler
  glow:
    'radial-gradient(circle at 10% 0%, rgba(239, 68, 68, 0.14), transparent 40%), ' +
    'radial-gradient(circle at 95% 25%, rgba(220, 38, 38, 0.08), transparent 38%)',
  // Beyaz yazının okunaklı kalması için geçiş #DC2626'dan başlar (#EF4444 üzerinde beyaz yazı zayıf kalıyordu).
  gradient: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)',
  header: '#B91C1C',
  heroShadow: '0px 16px 34px -14px rgba(153, 27, 27, 0.55)',
  buttonShadow: '0px 10px 22px -6px rgba(220, 38, 38, 0.45)',
  panelShadow: '0px 12px 30px -14px rgba(153, 27, 27, 0.22)',
};

// Koyu mod: koyu zemin, aynı ilk yardım kırmızısı. Yazılar koyu zeminde okunaklı olacak şekilde açıldı.
const KoyuKirmizi: typeof BeyazKirmizi = {
  text: '#F3F4F6',
  background: '#130B0C',
  backgroundElement: '#1F1517',
  backgroundSelected: '#3B1A1D',
  textSecondary: '#A8A2A3',
  border: 'rgba(248, 113, 113, 0.18)',
  primary: '#DC2626',
  primaryText: '#F87171',
  onPrimary: '#FFFFFF',
  primarySoft: 'rgba(248, 113, 113, 0.12)',
  primaryBorder: 'rgba(248, 113, 113, 0.32)',
  accent: '#EF4444',
  success: '#4ADE80',
  successSoft: 'rgba(74, 222, 128, 0.10)',
  warning: '#FBBF24',
  warningSoft: 'rgba(251, 191, 36, 0.10)',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.12)',
  glow:
    'radial-gradient(circle at 10% 0%, rgba(239, 68, 68, 0.16), transparent 40%), ' +
    'radial-gradient(circle at 95% 25%, rgba(220, 38, 38, 0.10), transparent 38%)',
  gradient: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)',
  header: '#7F1D1D',
  heroShadow: '0px 16px 34px -14px rgba(0, 0, 0, 0.7)',
  buttonShadow: '0px 10px 22px -6px rgba(220, 38, 38, 0.35)',
  panelShadow: '0px 12px 30px -14px rgba(0, 0, 0, 0.6)',
};

export const Colors = {
  light: BeyazKirmizi,
  dark: KoyuKirmizi,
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
