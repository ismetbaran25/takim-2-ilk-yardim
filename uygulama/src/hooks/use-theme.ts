/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useAyarlar } from '@/lib/ayarlar';

// Renkler telefonun ayarına göre değil, uygulamadaki Ayarlar → "Koyu mod" ve "Yüksek kontrast" anahtarlarına göre seçilir.
export function useTheme() {
  const { koyu, kontrast } = useAyarlar();
  return Colors[`${koyu ? 'dark' : 'light'}${kontrast ? 'Kontrast' : ''}` as keyof typeof Colors];
}
