import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { kartlar } from '@/data/kartlar';
import benzerler from '@/data/benzerler.json';
import { useTheme } from '@/hooks/use-theme';

type Ton = 'success' | 'warning' | 'danger' | 'notr';
type Bolum = { baslik: string; govde: string; ton: Ton; ikon: string };

// Kart metnini "Ne yapılır / Ne yapılmaz / Ne zaman 112" bölümlerine ayırır.
// Yalnızca görünümü değiştirir; metnin kendisine dokunmaz. Kalıba uymayan paragraf olduğu gibi gösterilir.
function bolumlere(metin: string): Bolum[] {
  return metin
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const m = p.match(/^([^:\n]{2,40}):\s*([\s\S]*)$/);
      if (!m) return { baslik: '', govde: p, ton: 'notr', ikon: '' };
      const baslik = m[1].trim();
      const govde = m[2].trim();
      const b = baslik.toLocaleLowerCase('tr');
      if (b.startsWith('ne yapılmaz')) return { baslik, govde, ton: 'warning', ikon: '⛔' };
      if (b.includes('112')) return { baslik, govde, ton: 'danger', ikon: '🚑' };
      if (b.startsWith('ne yapılır')) return { baslik, govde, ton: 'success', ikon: '✅' };
      return { baslik, govde, ton: 'notr', ikon: '' };
    });
}

export default function KartDetay() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const kart = kartlar.find((k) => String(k.id) === id);

  if (!kart) {
    return (
      <View style={[styles.bos, { backgroundColor: t.background }]}>
        <ThemedText>Kart bulunamadı.</ThemedText>
      </View>
    );
  }

  // Benzer kartlar EmbeddingGemma 2 ile önceden hesaplanır (src/data/benzerler.json).
  // Sıra benzerlik sırasıdır; listede olmayan id'ler atlanır.
  const benzerIdler: string[] = (benzerler as Record<string, string[]>)[String(kart.id)] ?? [];
  const benzerKartlar = benzerIdler
    .map((bid) => kartlar.find((k) => String(k.id) === bid))
    .filter((k) => k !== undefined);

  const renk = (ton: Ton) =>
    ton === 'notr'
      ? { kutu: t.backgroundElement, yazi: t.text }
      : { kutu: t[`${ton}Soft`], yazi: t[ton] };

  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: kart.durum }} />
      <ThemedText style={styles.baslik}>{kart.durum}</ThemedText>

      {bolumlere(kart.metin).map((b, i) => {
        const r = renk(b.ton);
        return (
          <View key={i} style={[styles.bolum, { backgroundColor: r.kutu }]}>
            {b.baslik !== '' && (
              <ThemedText style={[styles.bolumBaslik, { color: r.yazi }]}>
                {b.ikon} {b.baslik}
              </ThemedText>
            )}
            <ThemedText style={styles.bolumMetin}>{b.govde}</ThemedText>
          </View>
        );
      })}

      <ThemedText style={[styles.kaynak, { color: t.textSecondary }]}>Kaynak: {kart.kaynak}</ThemedText>

      {benzerKartlar.length > 0 && (
        <View style={styles.benzerAlan}>
          <ThemedText style={styles.benzerBaslik}>Benzer kartlar</ThemedText>
          {benzerKartlar.map((b) => (
            <Link key={String(b.id)} href={`/cards/${b.id}`} asChild>
              <Pressable
                style={({ pressed }) => [
                  styles.benzerKart,
                  { backgroundColor: t.backgroundElement, borderColor: t.border, opacity: pressed ? 0.85 : 1 },
                ]}>
                <ThemedText style={styles.benzerAd}>{b.durum}</ThemedText>
                <ThemedText style={[styles.ok, { color: t.primary }]}>›</ThemedText>
              </Pressable>
            </Link>
          ))}
        </View>
      )}

      <Uyari />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  bos: { flex: 1, padding: 24 },
  baslik: { fontSize: 28, lineHeight: 34, fontWeight: '700', marginBottom: 4 },
  bolum: { borderRadius: 14, padding: 14, gap: 6 },
  bolumBaslik: { fontSize: 16, fontWeight: '700' },
  bolumMetin: { fontSize: 16, lineHeight: 25 },
  kaynak: { fontSize: 13, marginTop: 4 },
  benzerAlan: { marginTop: 12, gap: 8 },
  benzerBaslik: { fontSize: 19, fontWeight: '700' },
  benzerKart: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  benzerAd: { fontSize: 16, fontWeight: '600' },
  ok: { fontSize: 24, lineHeight: 26, fontWeight: '600' },
});
