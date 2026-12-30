// Ana sayfadaki "Günün ipucu": her gün ilk yardım kartlarının "Ne yapılır" adımlarından biri.
// İpucu yalnızca kartlardan gelir (uydurma bilgi yok); seçilen dilde gösterilir. Gün tarayıcıda hesaplanır
// (sunucu ile tarayıcı çıktısı aynı kalsın diye sayfa açıldıktan sonra).
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { kartlarDilde } from '@/data/kartlar';
import { useTheme } from '@/hooks/use-theme';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';

type Ipucu = { kartId: string; kartAdi: string; metin: string };

/** Her kartın ilk bölümündeki numaralı adımlar ("1. ..."); 112'yi aramayı söyleyen adımlar atlanır (zaten şeritte var). */
function ipuclari(dil: Parameters<typeof kartlarDilde>[0]): Ipucu[] {
  return kartlarDilde(dil).flatMap((k) => {
    const ilkBolum = k.metin.split(/\n\s*\n/)[0] ?? '';
    return ilkBolum
      .split('\n')
      .map((s) => s.match(/^\s*\d+\.\s*(.+)$/)?.[1]?.trim())
      .filter((s): s is string => !!s && !/112/.test(s))
      .map((metin) => ({ kartId: String(k.id), kartAdi: k.durum, metin }));
  });
}

export default function GununIpucu() {
  const t = useTheme();
  const c = useCeviri();
  const { dil } = useAyarlar();
  const [gun, setGun] = useState<number | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => setGun(Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)));
    return () => cancelAnimationFrame(id);
  }, []);

  if (gun === null) return null;
  const liste = ipuclari(dil);
  if (liste.length === 0) return null;
  // Aynı gün hep aynı ipucu; ardışık günlerde farklı kartlara dağılsın diye asal bir adımla ilerlenir.
  const ipucu = liste[(gun * 7) % liste.length];

  return (
    <View style={[styles.kutu, { backgroundColor: t.backgroundElement, borderColor: t.border, boxShadow: t.panelShadow }]}>
      <View style={styles.ust}>
        <ThemedText style={[styles.etiket, { color: t.primaryText }]}>{c('💡  Günün ipucu')}</ThemedText>
        <ThemedText style={[styles.kart, { color: t.textSecondary }]} numberOfLines={1}>
          {ipucu.kartAdi}
        </ThemedText>
      </View>
      <ThemedText style={styles.metin}>{ipucu.metin}</ThemedText>
      <Link href={{ pathname: '/cards/[id]', params: { id: ipucu.kartId } }} asChild>
        <Pressable accessibilityRole="link">
          <ThemedText style={[styles.link, { color: t.primaryText }]}>{c('Kartın tamamını oku ›')}</ThemedText>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  kutu: { borderWidth: 1, borderRadius: 20, padding: 16, gap: 8 },
  ust: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  etiket: { fontSize: 13, fontWeight: '800', letterSpacing: 0.3 },
  kart: { fontSize: 13, fontWeight: '600', flexShrink: 1 },
  metin: { fontSize: 17, lineHeight: 25, fontWeight: '600' },
  link: { fontSize: 14, fontWeight: '700' },
});
