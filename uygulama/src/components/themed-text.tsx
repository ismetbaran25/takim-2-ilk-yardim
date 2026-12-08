import { Platform, StyleSheet, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useYaziOlcegi } from '@/lib/yaziBoyutu';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
  /** true ise Ayarlar'daki yazı boyutu bu metne uygulanmaz (ör. boyut önizlemeleri). */
  sabitBoyut?: boolean;
};

export function ThemedText({ style, type = 'default', themeColor, sabitBoyut, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const olcek = useYaziOlcegi();
  const birlesik: StyleProp<TextStyle> = [{ color: theme[themeColor ?? 'text'] }, styles[type], style];

  // Ayarlar → "Büyük yazı": yazı boyutu ve satır yüksekliği aynı oranda büyütülür.
  if (olcek !== 1 && !sabitBoyut) {
    const duz: TextStyle = StyleSheet.flatten(birlesik) ?? {};
    return (
      <Text
        style={[
          duz,
          {
            fontSize: (duz.fontSize ?? 14) * olcek,
            lineHeight: typeof duz.lineHeight === 'number' ? duz.lineHeight * olcek : undefined,
          },
        ]}
        {...rest}
      />
    );
  }

  return <Text style={birlesik} {...rest} />;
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
