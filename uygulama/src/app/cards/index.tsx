import { Link, Stack } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { kartlar } from '@/data/kartlar';
import { useTheme } from '@/hooks/use-theme';

// Listede kartın ilk adımını kısa önizleme olarak gösterir ("Ne yapılır:\n1. ..." → "...").
function onizleme(metin: string) {
  const ilkAdim = metin.match(/1\.\s*(.+)/)?.[1];
  return ilkAdim ?? metin;
}

const kucuk = (s: string) => s.toLocaleLowerCase('tr');

export default function KartListesi() {
  const t = useTheme();
  const [arama, setArama] = useState('');
  const aranan = kucuk(arama.trim());
  const sonuc = aranan
    ? kartlar.filter((k) => kucuk(k.durum).includes(aranan) || kucuk(k.metin).includes(aranan))
    : kartlar;

  return (
    <>
      <Stack.Screen options={{ title: 'İlk Yardım Kartları' }} />
      <FlatList
        style={{ backgroundColor: t.background }}
        data={sonuc}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <TextInput
            value={arama}
            onChangeText={setArama}
            placeholder="🔍  Kart ara (ör. burkulma, yanık)"
            placeholderTextColor={t.textSecondary}
            style={[styles.arama, { backgroundColor: t.backgroundElement, borderColor: t.border, color: t.text }]}
          />
        }
        ListEmptyComponent={
          <ThemedText style={[styles.bos, { color: t.textSecondary }]}>
            Bu aramayla eşleşen kart yok. Sor ekranından sorabilir ya da sağlık birimine başvurabilirsiniz.
          </ThemedText>
        }
        ListFooterComponent={<Uyari />}
        renderItem={({ item, index }) => (
          <Link href={{ pathname: '/cards/[id]', params: { id: String(item.id) } }} asChild>
            <Pressable
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: t.backgroundElement, borderColor: t.border, opacity: pressed ? 0.85 : 1 },
              ]}>
              <View style={[styles.rozet, { backgroundColor: t.primarySoft }]}>
                <ThemedText style={[styles.rozetMetin, { color: t.primary }]}>{index + 1}</ThemedText>
              </View>
              <View style={styles.flex}>
                <ThemedText style={styles.baslik}>{item.durum}</ThemedText>
                <ThemedText numberOfLines={2} style={[styles.onizleme, { color: t.textSecondary }]}>
                  {onizleme(item.metin)}
                </ThemedText>
              </View>
              <ThemedText style={[styles.ok, { color: t.primary }]}>›</ThemedText>
            </Pressable>
          </Link>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { padding: 16, gap: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  arama: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, marginBottom: 4 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  rozet: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  rozetMetin: { fontWeight: '700', fontSize: 15 },
  baslik: { fontSize: 17, fontWeight: '700' },
  onizleme: { fontSize: 14, lineHeight: 20 },
  ok: { fontSize: 26, lineHeight: 28, fontWeight: '600' },
  bos: { textAlign: 'center', paddingVertical: 24 },
});
