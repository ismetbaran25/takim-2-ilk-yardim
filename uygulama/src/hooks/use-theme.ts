/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useKoyuMod } from '@/lib/ayarlar';

// Renkler telefonun ayarına göre değil, uygulamadaki Ayarlar → "Koyu mod" anahtarına göre seçilir.
export function useTheme() {
  return Colors[useKoyuMod() ? 'dark' : 'light'];
}
