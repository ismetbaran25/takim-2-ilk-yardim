import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { BolumBasligi, Belir, Ekran, IlkYardimIsareti, PanelDugme } from '@/components/arayuz';
import BirimDurumu from '@/components/BirimDurumu';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { useTheme } from '@/hooks/use-theme';
import { birim, birimiAra, birimNumarasi } from '@/lib/birim';
import { useCeviri } from '@/lib/ayarlar';

// Hızlı erişim kutusu: küçük, üç sütunlu ızgarada; açıklama ekran okuyucuya ipucu olarak verilir.
function MenuKarti({ href, ikon, baslik, aciklama }: { href: Href; ikon: string; baslik: string; aciklama: string }) {
  const t = useTheme();
  const c = useCeviri();
  return (
    <Link href={href} asChild>
      <PanelDugme style={styles.menuKarti} accessibilityLabel={c(baslik)} accessibilityHint={c(aciklama)}>
        <View style={[styles.ikonKutu, { backgroundColor: t.primarySoft, borderColor: t.primaryBorder }]}>
          <ThemedText style={styles.ikon}>{ikon}</ThemedText>
        </View>
        <ThemedText style={styles.menuBaslik} numberOfLines={1}>
          {c(baslik)}
        </ThemedText>
      </PanelDugme>
    </Link>
  );
}

export default function AnaSayfa() {
  const t = useTheme();
  const c = useCeviri();
  return (
    <Ekran>
      {/* Kırmızı giriş bloğu */}
      <Belir>
        <View style={[styles.hero, { backgroundColor: t.primary, backgroundImage: t.gradient, boxShadow: t.heroShadow }]}>
          <View style={styles.heroUst}>
            <View style={styles.heroEtiket}>
              <View style={[styles.heroNokta, { backgroundColor: t.onPrimary }]} />
              <ThemedText style={[styles.heroEtiketMetin, { color: t.onPrimary }]}>{c('Takım 2 · Kampüs Sağlık')}</ThemedText>
            </View>
            <IlkYardimIsareti boyut={52} ters />
          </View>
          <ThemedText style={[styles.heroBaslik, { color: t.onPrimary }]}>
            {c('İlk yardım bilgisi,\nher an yanınızda.')}
          </ThemedText>
          <ThemedText style={styles.heroAlt}>
            {c('Adım adım ilk yardım kartları, sağlık birimi bilgisi ve kartlara dayanarak yanıt veren asistan.')}
          </ThemedText>
          <Link href="/sor" asChild>
            <Pressable
              style={({ pressed }) => [
                styles.heroDugme,
                { backgroundColor: t.onPrimary, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}>
              {/* Düğme zemini her temada beyaz; yazı koyu renkte kalır ki iki modda da okunsun. */}
              <ThemedText style={[styles.heroDugmeMetin, { color: '#1F2937' }]}>{c('💬  Asistana Sor')}</ThemedText>
            </Pressable>
          </Link>
        </View>
      </Belir>

      <Belir sira={2}>
        <BolumBasligi>{c('Hızlı erişim')}</BolumBasligi>
      </Belir>
      <Belir sira={3}>
        <View style={styles.hizliIzgara}>
          <MenuKarti href="/cards" ikon="🩹" baslik="Kartlar" aciklama="İlk yardım kartları" />
          <MenuKarti href="/sor" ikon="💬" baslik="Soru Sor" aciklama="Kartlara dayanarak yanıt veren asistan" />
          <MenuKarti href="/saglik-karti" ikon="🪪" baslik="Sağlık Kartım" aciklama="Alerji, kan grubu ve acil durum kişisi" />
          <MenuKarti href="/agri-haritasi" ikon="🧍" baslik="Ağrı Haritası" aciklama="Ağrıyan yeri seçin, öneri alın" />
          <MenuKarti href="/reels" ikon="📱" baslik="Reels" aciklama="Kaydırarak izlenen kısa videolar" />
          <MenuKarti href="/canta-kontrol" ikon="🧰" baslik="Çanta Kontrolü" aciklama="Çantanın fotoğrafını çekin, eksikleri görün" />
          <MenuKarti href="/duyurular" ikon="📢" baslik="Duyurular" aciklama="Kampüs sağlık birimi duyuruları" />
          <MenuKarti href="/videolar" ikon="🎬" baslik="Videolar" aciklama="YouTube Shorts videolarımız" />
          <MenuKarti href="/ayarlar" ikon="⚙️" baslik="Ayarlar" aciklama="Büyük yazı ve koyu mod" />
        </View>
      </Belir>

      <Belir sira={7}>
        <BolumBasligi>{c('Sağlık birimi')}</BolumBasligi>
      </Belir>
      <Belir sira={8}>
        <View style={[styles.birim, { backgroundColor: t.backgroundElement, borderColor: t.border, boxShadow: t.panelShadow }]}>
          <Link href="/saglik-birimi" asChild>
            <Pressable style={styles.birimBilgi} accessibilityRole="link">
              <ThemedText style={styles.birimBaslik}>🏥  {birim.ad}</ThemedText>
              <ThemedText style={[styles.birimSatir, { color: t.textSecondary }]}>🕘  {birim.saatler}</ThemedText>
              <BirimDurumu />
              <ThemedText style={[styles.birimDetay, { color: t.primaryText }]}>{c('Konum ve iletişim ›')}</ThemedText>
            </Pressable>
          </Link>
          {birimNumarasi !== '' && (
            <Pressable
              onPress={birimiAra}
              accessibilityLabel={c('Sağlık birimini ara')}
              style={({ pressed }) => [
                styles.araDugme,
                { backgroundColor: t.primary, backgroundImage: t.gradient, transform: [{ scale: pressed ? 0.96 : 1 }] },
              ]}>
              <ThemedText style={[styles.araMetin, { color: t.onPrimary }]}>{c('📞  Ara')}</ThemedText>
            </Pressable>
          )}
        </View>
      </Belir>

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { borderRadius: 24, padding: 22, gap: 12 },
  heroUst: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  heroEtiket: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 11,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  heroNokta: { width: 7, height: 7, borderRadius: 4 },
  heroEtiketMetin: { fontSize: 12.5, fontWeight: '600' },
  heroBaslik: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.5 },
  heroAlt: { fontSize: 15, lineHeight: 22, color: '#FEE2E2' },
  heroDugme: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  heroDugmeMetin: { fontSize: 16, fontWeight: '800' },
  hizliIzgara: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  menuKarti: { flexGrow: 1, flexBasis: '30%', maxWidth: '33%', alignItems: 'center', gap: 6, paddingVertical: 12, paddingHorizontal: 6, borderRadius: 16 },
  ikonKutu: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ikon: { fontSize: 19, lineHeight: 24 },
  menuBaslik: { fontSize: 13, fontWeight: '700' },
  birim: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 22, padding: 16 },
  birimBilgi: { flex: 1, gap: 6 },
  birimBaslik: { fontSize: 16.5, fontWeight: '700' },
  birimSatir: { fontSize: 14, lineHeight: 20 },
  birimDetay: { fontSize: 13.5, fontWeight: '700' },
  araDugme: { borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  araMetin: { fontSize: 15, fontWeight: '800' },
});
