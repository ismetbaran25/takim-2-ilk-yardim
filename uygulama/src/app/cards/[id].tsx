import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { kartlar } from '@/data/kartlar';
import benzerler from '@/data/benzerler.json';

export default function KartDetay() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const kart = kartlar.find((k) => String(k.id) === id);

  if (!kart) {
    return (
      <ThemedView style={styles.bos}>
        <ThemedText>Kart bulunamadı.</ThemedText>
      </ThemedView>
    );
  }

  // Benzer kartlar EmbeddingGemma 2 ile önceden hesaplanır (src/data/benzerler.json).
  // Sıra benzerlik sırasıdır; listede olmayan id'ler atlanır.
  const benzerIdler: string[] = (benzerler as Record<string, string[]>)[String(kart.id)] ?? [];
  const benzerKartlar = benzerIdler
    .map((bid) => kartlar.find((k) => String(k.id) === bid))
    .filter((k) => k !== undefined);

  return (
    <ThemedView style={styles.flex}>
      <Stack.Screen options={{ title: kart.durum }} />
      <ScrollView contentContainerStyle={styles.container}>
        <ThemedText type="title">{kart.durum}</ThemedText>
        <ThemedText>{kart.metin}</ThemedText>
        <ThemedText style={styles.kaynak}>Kaynak: {kart.kaynak}</ThemedText>

        {benzerKartlar.length > 0 && (
          <ThemedView style={styles.benzerAlan}>
            <ThemedText type="subtitle">Benzer kartlar</ThemedText>
            {benzerKartlar.map((b) => (
              <Link key={String(b.id)} href={`/cards/${b.id}`} asChild>
                <Pressable style={styles.benzerKart}>
                  <ThemedText>{b.durum}</ThemedText>
                </Pressable>
              </Link>
            ))}
          </ThemedView>
        )}

        <ThemedText style={styles.uyari}>
          {"Bu uygulama tanı veya tedavi önermez. Acil durumda 112'yi arayın."}
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 16, gap: 12 },
  bos: { flex: 1, padding: 24 },
  kaynak: { opacity: 0.6, marginTop: 8 },
  benzerAlan: { marginTop: 16, gap: 8 },
  benzerKart: {
    borderWidth: 1,
    borderColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  uyari: { fontSize: 12, opacity: 0.7, marginTop: 16 },
});
