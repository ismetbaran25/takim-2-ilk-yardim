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
    'radial-gradient(circle at 10% 0%, rgba(239, 68, 68, 0.18), transparent 42%), ' +
    'radial-gradient(circle at 95% 25%, rgba(220, 38, 38, 0.10), transparent 40%), ' +
    'radial-gradient(circle at 50% 100%, rgba(255, 107, 91, 0.10), transparent 45%)',
  // Beyaz yazının okunaklı kalması için geçiş #DC2626'dan başlar (#EF4444 üzerinde beyaz yazı zayıf kalıyordu).
  gradient: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 55%, #991B1B 100%)',
  // Tanıtım sitesindeki parlak kırmızı çizgi (yazısız süslerde: bölüm başlığı çizgisi gibi).
  vurgu: 'linear-gradient(90deg, #DC2626, #FF6B5B)',
  // Büyük kırmızı kutunun sağ üstündeki ışık.
  heroIsik: 'radial-gradient(circle at 88% 8%, rgba(255, 255, 255, 0.22), transparent 42%)',
  header: '#B91C1C',
  headerGradient: 'linear-gradient(120deg, #DC2626 0%, #BD1F1F 100%)',
  heroShadow: '0px 30px 60px -20px rgba(220, 38, 38, 0.5)',
  buttonShadow: '0px 12px 26px -12px rgba(220, 38, 38, 0.7)',
  panelShadow: '0px 12px 30px -14px rgba(153, 27, 27, 0.22)',
  // 112 düğmesinin ışıltısı
  acilIsik: '0px 0px 22px 3px rgba(255, 90, 70, 0.32)',
};

// Koyu mod: koyu zemin, aynı ilk yardım kırmızısı. Yazılar koyu zeminde okunaklı olacak şekilde açıldı.
const KoyuKirmizi: typeof BeyazKirmizi = {
  text: '#F3F4F6',
  background: '#140C0D',
  backgroundElement: '#1F1517',
  backgroundSelected: '#3B1A1D',
  textSecondary: '#A8A2A3',
  border: 'rgba(248, 113, 113, 0.22)',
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
    'radial-gradient(circle at 10% 0%, rgba(239, 68, 68, 0.24), transparent 42%), ' +
    'radial-gradient(circle at 95% 25%, rgba(220, 38, 38, 0.14), transparent 40%), ' +
    'radial-gradient(circle at 50% 100%, rgba(255, 90, 70, 0.12), transparent 45%)',
  gradient: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 55%, #991B1B 100%)',
  vurgu: 'linear-gradient(90deg, #DC2626, #FF6B5B)',
  heroIsik: 'radial-gradient(circle at 88% 8%, rgba(255, 255, 255, 0.18), transparent 42%)',
  header: '#7F1D1D',
  headerGradient: 'linear-gradient(120deg, #991B1B 0%, #7F1D1D 100%)',
  heroShadow: '0px 30px 60px -20px rgba(220, 38, 38, 0.45)',
  buttonShadow: '0px 12px 26px -12px rgba(220, 38, 38, 0.7)',
  panelShadow: '0px 24px 50px -24px rgba(0, 0, 0, 0.8), 0px 0px 0px 1px rgba(248, 113, 113, 0.06)',
  acilIsik: '0px 0px 30px 6px rgba(255, 90, 70, 0.45)',
};

// Yüksek kontrast (Ayarlar → Yüksek kontrast): düz zemin, en koyu/en açık yazı, kalın renkli çerçeveler.
// Işıltı, renk geçişi ve gölge kapatılır; kırmızı düğmeler beyaz yazıyla okunaklı kalacak kadar koyu.
const SUSSUZ = 'linear-gradient(transparent, transparent)';
const GOLGESIZ = '0px 0px 0px 0px transparent';
const KontrastAcik: typeof BeyazKirmizi = {
  ...BeyazKirmizi,
  text: '#000000',
  background: '#FFFFFF',
  backgroundElement: '#FFFFFF',
  textSecondary: '#1F2937',
  border: '#1F2937',
  primary: '#B91C1C',
  primaryText: '#7F1D1D',
  primarySoft: '#FEE2E2',
  primaryBorder: '#7F1D1D',
  success: '#14532D',
  warning: '#78350F',
  danger: '#7F1D1D',
  glow: SUSSUZ,
  gradient: 'linear-gradient(#B91C1C, #B91C1C)',
  vurgu: 'linear-gradient(#B91C1C, #B91C1C)',
  heroIsik: SUSSUZ,
  header: '#7F1D1D',
  headerGradient: 'linear-gradient(#7F1D1D, #7F1D1D)',
  heroShadow: GOLGESIZ,
  buttonShadow: GOLGESIZ,
  panelShadow: GOLGESIZ,
  acilIsik: GOLGESIZ,
};
const KontrastKoyu: typeof BeyazKirmizi = {
  ...KoyuKirmizi,
  text: '#FFFFFF',
  background: '#000000',
  backgroundElement: '#000000',
  textSecondary: '#F3F4F6',
  border: '#F3F4F6',
  primary: '#B91C1C',
  primaryText: '#FCA5A5',
  primarySoft: '#2A0A0A',
  primaryBorder: '#FCA5A5',
  success: '#86EFAC',
  warning: '#FDE68A',
  danger: '#FCA5A5',
  glow: SUSSUZ,
  gradient: 'linear-gradient(#B91C1C, #B91C1C)',
  vurgu: 'linear-gradient(#FCA5A5, #FCA5A5)',
  heroIsik: SUSSUZ,
  header: '#7F1D1D',
  headerGradient: 'linear-gradient(#7F1D1D, #7F1D1D)',
  heroShadow: GOLGESIZ,
  buttonShadow: GOLGESIZ,
  panelShadow: GOLGESIZ,
  acilIsik: GOLGESIZ,
};

export const Colors = {
  light: BeyazKirmizi,
  dark: KoyuKirmizi,
  lightKontrast: KontrastAcik,
  darkKontrast: KontrastKoyu,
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

/** Tanıtım sitesiyle aynı başlık yazı tipi (Plus Jakarta Sans, SIL OFL; assets/fonts). Kiril harfi olmadığından Rusçada kullanılmaz. */
export const BaslikYazisi = { kalin: 'Jakarta-Bold', ekstra: 'Jakarta-ExtraBold' } as const;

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
