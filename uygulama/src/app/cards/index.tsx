import { Link, Stack } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, TextInput, View } from 'react-native';
import { Belir, Etiket, PanelDugme } from '@/components/arayuz';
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
  const [odak, setOdak] = useState(false);
  const aranan = kucuk(arama.trim());
  const sonuc = aranan
    ? kartlar.filter((k) => kucuk(k.durum).includes(aranan) || kucuk(k.metin).includes(aranan))
    : kartlar;

  return (
    <View style={[styles.flex, { backgroundColor: t.background, backgroundImage: t.glow }]}>
      <Stack.Screen options={{ title: 'İlk Yardım Kartları' }} />
      <FlatList
        data={sonuc}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.ust}>
            <Etiket>{`${kartlar.length} ilk yardım kartı`}</Etiket>
            <TextInput
              value={arama}
              onChangeText={setArama}
              onFocus={() => setOdak(true)}
              onBlur={() => setOdak(false)}
              placeholder="🔍  Kart ara (ör. burkulma, yanık)"
              placeholderTextColor={t.textSecondary}
              style={[
                styles.arama,
                {
                  backgroundColor: t.backgroundElement,
                  borderColor: odak ? t.primary : t.border,
                  color: t.text,
                  boxShadow: odak ? `0px 0px 0px 3px ${t.primarySoft}` : undefined,
                },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          <ThemedText style={[styles.bos, { color: t.textSecondary }]}>
            Bu aramayla eşleşen kart yok. Sor ekranından sorabilir ya da sağlık birimine başvurabilirsiniz.
          </ThemedText>
        }
        ListFooterComponent={<Uyari />}
        renderItem={({ item, index }) => (
          <Belir sira={index}>
            <Link href={{ pathname: '/cards/[id]', params: { id: String(item.id) } }} asChild>
              <PanelDugme style={styles.card}>
                <View style={[styles.rozet, { backgroundColor: t.primarySoft, borderColor: t.primaryBorder }]}>
                  <ThemedText style={[styles.rozetMetin, { color: t.primaryText }]}>
                    {String(index + 1).padStart(2, '0')}
                  </ThemedText>
                </View>
                <View style={styles.flex}>
                  <ThemedText style={styles.baslik}>{item.durum}</ThemedText>
                  <ThemedText numberOfLines={2} style={[styles.onizleme, { color: t.textSecondary }]}>
                    {onizleme(item.metin)}
                  </ThemedText>
                </View>
                <ThemedText style={[styles.ok, { color: t.primaryText }]}>›</ThemedText>
              </PanelDugme>
            </Link>
          </Belir>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { padding: 20, paddingBottom: 40, gap: 12, width: '100%', maxWidth: 620, alignSelf: 'center' },
  ust: { gap: 12, marginBottom: 2 },
  arama: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 16 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 18 },
  rozet: { width: 42, height: 42, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  rozetMetin: { fontWeight: '800', fontSize: 14 },
  baslik: { fontSize: 17, fontWeight: '700' },
  onizleme: { fontSize: 14, lineHeight: 20 },
  ok: { fontSize: 26, lineHeight: 28, fontWeight: '600' },
  bos: { textAlign: 'center', paddingVertical: 24 },
});
