// src/components/AcilSerit.tsx
// "Acil Kırmızı" temasının 112 şeridi. Yanlışlıkla acil çağrı yapılmasın diye aramadan önce onay ister.
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useNabiz } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { ara112 } from '@/lib/acil';
import { useCeviri } from '@/lib/ayarlar';

export default function AcilSerit() {
  const t = useTheme();
  const c = useCeviri();
  // 112 rozetinin arkasındaki ışık yavaşça "nefes alır" (Hareketi azalt açıksa durur).
  const nabiz = useNabiz(1400);
  return (
    <Pressable
      onPress={ara112}
      accessibilityRole="button"
      accessibilityLabel={c('112 Acil Çağrı Merkezini ara')}
      style={({ pressed }) => [
        styles.serit,
        {
          backgroundColor: t.backgroundElement,
          borderColor: t.primary,
          boxShadow: t.buttonShadow,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}>
      <View style={styles.sol}>
        <ThemedText style={[styles.baslik, { color: t.danger }]}>{c('Acil durumda hemen arayın')}</ThemedText>
        <ThemedText style={[styles.alt, { color: t.textSecondary }]}>{c('Bilinç kaybı, nefes almama, ciddi kanama')}</ThemedText>
      </View>
      <View>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.isik,
            {
              backgroundColor: t.primary,
              boxShadow: t.acilIsik,
              opacity: nabiz.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.55] }),
              transform: [{ scale: nabiz.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }],
            },
          ]}
        />
        <View style={[styles.rozet, { backgroundColor: t.primary, backgroundImage: t.gradient, boxShadow: t.buttonShadow }]}>
          <ThemedText style={[styles.rozetMetin, { color: t.onPrimary }]}>112</ThemedText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  serit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderRadius: 16,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 12,
  },
  sol: { flex: 1, gap: 2 },
  baslik: { fontSize: 15, fontWeight: '800' },
  alt: { fontSize: 12.5, lineHeight: 17 },
  rozet: { borderRadius: 12, paddingVertical: 8, paddingHorizontal: 16 },
  isik: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 12 },
  rozetMetin: { fontSize: 20, lineHeight: 24, fontWeight: '900', letterSpacing: 0.5 },
});
