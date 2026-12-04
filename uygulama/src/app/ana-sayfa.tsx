import { Link, type Href } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import veri from '@/data/veri.json';
import { useTheme } from '@/hooks/use-theme';
import { onayIste } from '@/lib/onay';

// Numara yalnızca veri.json'daki sağlık birimi bilgisinden alınır; içindeki rakamlar dışında her şey atılır.
const birim = veri.birim;
const birimNumarasi = (birim.iletisim.match(/Telefon:\s*([\d\s]+)/)?.[1] ?? '').replace(/\D/g, '');

function birimiAra() {
  if (!birimNumarasi) return;
  onayIste(`${birim.ad} aranacak (${birim.saatler}). Devam etmek istiyor musunuz?`, () => {
    Linking.openURL(`tel:${birimNumarasi}`);
  });
}

function MenuKarti({ href, ikon, baslik, aciklama }: { href: Href; ikon: string; baslik: string; aciklama: string }) {
  const t = useTheme();
  return (
    <Link href={href} asChild>
      <Pressable
        style={({ pressed }) => [
          styles.menuKarti,
          { backgroundColor: t.backgroundElement, borderColor: t.border, opacity: pressed ? 0.85 : 1 },
        ]}>
        <View style={[styles.ikonDaire, { backgroundColor: t.primarySoft }]}>
          <ThemedText style={styles.ikon}>{ikon}</ThemedText>
        </View>
        <View style={styles.flex}>
          <ThemedText style={styles.menuBaslik}>{baslik}</ThemedText>
          <ThemedText style={[styles.menuAciklama, { color: t.textSecondary }]}>{aciklama}</ThemedText>
        </View>
        <ThemedText style={[styles.ok, { color: t.primary }]}>›</ThemedText>
      </Pressable>
    </Link>
  );
}

export default function AnaSayfa() {
  const t = useTheme();
  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <View style={[styles.heroDaire, { backgroundColor: t.primarySoft }]}>
          <ThemedText style={styles.heroIkon}>⛑️</ThemedText>
        </View>
        <ThemedText style={styles.heroBaslik}>İlk yardım bilgisi, her an yanınızda</ThemedText>
        <ThemedText style={[styles.heroAlt, { color: t.textSecondary }]}>
          Kampüste karşılaşabileceğiniz durumlar için adım adım ilk yardım kartları ve sağlık birimi bilgisi.
        </ThemedText>
      </View>

      <MenuKarti
        href="/cards"
        ikon="🩹"
        baslik="İlk Yardım Kartları"
        aciklama="Burkulma, yanık, bayılma ve daha fazlası"
      />
      <MenuKarti
        href="/sor"
        ikon="💬"
        baslik="Soru Sor"
        aciklama="Kartlara dayanarak yanıt veren asistan"
      />

      <View style={[styles.birimKarti, { backgroundColor: t.backgroundElement, borderColor: t.border }]}>
        <ThemedText style={styles.birimBaslik}>🏥 {birim.ad}</ThemedText>
        <ThemedText style={[styles.birimSatir, { color: t.textSecondary }]}>🕘 {birim.saatler}</ThemedText>
        <ThemedText style={[styles.birimSatir, { color: t.textSecondary }]}>📍 {birim.konum}</ThemedText>
        {birimNumarasi !== '' && (
          <Pressable
            onPress={birimiAra}
            style={({ pressed }) => [styles.araDugme, { backgroundColor: t.primary, opacity: pressed ? 0.85 : 1 }]}>
            <ThemedText style={[styles.araMetin, { color: t.onPrimary }]}>📞 Sağlık Birimini Ara</ThemedText>
          </Pressable>
        )}
      </View>

      <Uyari />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 20, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' },
  hero: { alignItems: 'center', gap: 10, paddingVertical: 12 },
  heroDaire: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  heroIkon: { fontSize: 42, lineHeight: 50 },
  heroBaslik: { fontSize: 24, lineHeight: 30, fontWeight: '700', textAlign: 'center' },
  heroAlt: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  menuKarti: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16, borderWidth: 1 },
  ikonDaire: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  ikon: { fontSize: 24, lineHeight: 30 },
  menuBaslik: { fontSize: 17, fontWeight: '700' },
  menuAciklama: { fontSize: 14, lineHeight: 20 },
  ok: { fontSize: 28, lineHeight: 30, fontWeight: '600' },
  birimKarti: { padding: 16, borderRadius: 16, borderWidth: 1, gap: 6 },
  birimBaslik: { fontSize: 17, fontWeight: '700', marginBottom: 2 },
  birimSatir: { fontSize: 14, lineHeight: 20 },
  araDugme: { marginTop: 10, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  araMetin: { fontWeight: '700', fontSize: 16 },
});
