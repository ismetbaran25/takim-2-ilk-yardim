import { createContext, useContext } from 'react';
import { Platform, StyleSheet, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import { BaslikYazisi, Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAyarlar, useYaziOlcegi } from '@/lib/ayarlar';

/** Başlık yazı tipi yüklendi mi (src/app/_layout.tsx). Yüklenmeden önce sistem yazı tipi kullanılır. */
export const YaziTipiHazir = createContext(false);

/**
 * Kalın yazılar (700 ve üstü) tanıtım sitesindeki Plus Jakarta Sans ile gösterilir.
 * Yazı tipinin kendi kalınlığı kullanılır; fontWeight 'normal' yapılır ki tarayıcı üstüne sahte kalınlık eklemesin.
 * Rusçada kullanılmaz (yazı tipinde Kiril harfi yok); stilde fontFamily verilmişse ona dokunulmaz.
 */
export function baslikAilesi(stil: TextStyle, dil: string, hazir: boolean): TextStyle | null {
  if (!hazir || dil === 'ru' || stil.fontFamily) return null;
  const w = String(stil.fontWeight ?? '');
  if (w === '800' || w === '900') return { fontFamily: BaslikYazisi.ekstra, fontWeight: 'normal' };
  if (w === '700' || w === 'bold') return { fontFamily: BaslikYazisi.kalin, fontWeight: 'normal' };
  return null;
}

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
  /** true ise Ayarlar'daki yazı boyutu bu metne uygulanmaz (ör. boyut önizlemeleri). */
  sabitBoyut?: boolean;
};

export function ThemedText({ style, type = 'default', themeColor, sabitBoyut, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const olcek = useYaziOlcegi();
  const { dil, okunakli } = useAyarlar();
  const hazir = useContext(YaziTipiHazir);
  const birlesik: StyleProp<TextStyle> = [{ color: theme[themeColor ?? 'text'] }, styles[type], style];
  const duz: TextStyle = StyleSheet.flatten(birlesik) ?? {};
  // Ayarlar → "Okunaklı yazı": süslü başlık yazı tipi yok, harfler biraz daha aralıklı, büyük harfe çevirme yok.
  const aile: TextStyle | null = okunakli
    ? { letterSpacing: Math.max(duz.letterSpacing ?? 0, 0) + 0.4, textTransform: 'none' }
    : baslikAilesi(duz, dil, hazir);

  // Ayarlar → "Büyük yazı": yazı boyutu ve satır yüksekliği aynı oranda büyütülür.
  if (olcek !== 1 && !sabitBoyut) {
    return (
      <Text
        style={[
          duz,
          aile,
          {
            fontSize: (duz.fontSize ?? 14) * olcek,
            lineHeight: typeof duz.lineHeight === 'number' ? duz.lineHeight * olcek : undefined,
          },
        ]}
        {...rest}
      />
    );
  }

  return <Text style={[birlesik, aile]} {...rest} />;
}

const styles = StyleSheet.create({
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
  },
  default: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  title: {
    fontSize: 48,
    fontWeight: 600,
    lineHeight: 52,
  },
  subtitle: {
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 600,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: 14,
    color: '#3c87f7',
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
