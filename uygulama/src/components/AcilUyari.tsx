// src/components/AcilUyari.tsx
// Çok ciddi bir vaka sorulduğunda çıkan büyük kırmızı uyarı: "Hemen 112 ile iletişime geçin".
// 112 düğmesi aramadan önce onay ister; ekran okuyucular uyarıyı hemen okur.
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import type { CiddiVaka } from '@/data/ciddiVakalar';
import { kartiCevir } from '@/data/kartlar';
import { useTheme } from '@/hooks/use-theme';
import { ara112 } from '@/lib/acil';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';

type Props = { vaka: CiddiVaka; kartBaglantisi?: boolean };

export default function AcilUyari({ vaka: asilVaka, kartBaglantisi = true }: Props) {
  const t = useTheme();
  const c = useCeviri();
  const { dil } = useAyarlar();
  // Vakanın adı seçili dilde gösterilir.
  const vaka = kartiCevir(asilVaka, dil);
  const [nabiz] = useState(() => new Animated.Value(0));

  // 112 düğmesi hafifçe nabız gibi atar ki gözden kaçmasın.
  useEffect(() => {
    const dongu = Animated.loop(
      Animated.sequence([
        Animated.timing(nabiz, { toValue: 1, duration: 650, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(nabiz, { toValue: 0, duration: 650, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    dongu.start();
    return () => dongu.stop();
  }, [nabiz]);

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={[styles.kutu, { backgroundColor: t.primary, backgroundImage: t.gradient, boxShadow: t.heroShadow }]}>
      <View style={styles.ust}>
        <ThemedText style={styles.ikon}>🚨</ThemedText>
        <View style={styles.flex}>
          <ThemedText style={[styles.etiket, { color: t.onPrimary }]}>{c('ACİL DURUM')}</ThemedText>
          <ThemedText style={[styles.baslik, { color: t.onPrimary }]}>{c('Hemen 112 ile iletişime geçin')}</ThemedText>
        </View>
      </View>
      <ThemedText style={[styles.aciklama, { color: t.onPrimary }]}>
        {c("Anlattığınız durum ({durum}) hayati tehlike taşıyabilir. Önce 112'yi arayın; görevlinin söylediklerini uygulayın.", {
          durum: dil === 'tr' ? vaka.durum.toLocaleLowerCase('tr') : vaka.durum,
        })}
      </ThemedText>

      <Animated.View style={{ transform: [{ scale: nabiz.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] }) }] }}>
        <Pressable
          onPress={ara112}
          accessibilityRole="button"
          accessibilityLabel={c('112 Acil Çağrı Merkezini ara')}
          style={({ pressed }) => [styles.araDugme, { opacity: pressed ? 0.85 : 1 }]}>
          <ThemedText style={[styles.araMetin, { color: t.primary }]}>{c("📞  112'yi Ara")}</ThemedText>
        </Pressable>
      </Animated.View>

      {kartBaglantisi && (
        <Link href={{ pathname: '/cards/[id]', params: { id: String(vaka.id) } }} asChild>
          <Pressable accessibilityRole="link" style={styles.kartLink}>
            <ThemedText style={[styles.kartLinkMetin, { color: t.onPrimary }]}>
              {c('Beklerken ne yapmalı? “{durum}” kartını aç ›', { durum: vaka.durum })}
            </ThemedText>
          </Pressable>
        </Link>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  kutu: { borderRadius: 22, padding: 20, gap: 14 },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ikon: { fontSize: 34, lineHeight: 42 },
  etiket: { fontSize: 12, fontWeight: '900', letterSpacing: 1.4, opacity: 0.9 },
  baslik: { fontSize: 22, lineHeight: 28, fontWeight: '900', letterSpacing: -0.3 },
  aciklama: { fontSize: 15, lineHeight: 22, opacity: 0.95 },
  araDugme: { backgroundColor: '#FFFFFF', borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  araMetin: { fontSize: 20, fontWeight: '900', letterSpacing: 0.3 },
  kartLink: { alignItems: 'center', paddingVertical: 4 },
  kartLinkMetin: { fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },
});
