import { Link, type Href } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';
import { BolumBasligi, Belir, Ekran, Etiket, GradientDugme, IlkYardimIsareti, Panel, PanelDugme } from '@/components/arayuz';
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
      <PanelDugme style={styles.menuKarti}>
        <View style={[styles.ikonKutu, { backgroundColor: t.primarySoft, borderColor: t.primaryBorder }]}>
          <ThemedText style={styles.ikon}>{ikon}</ThemedText>
        </View>
        <View style={styles.flex}>
          <ThemedText style={styles.menuBaslik}>{baslik}</ThemedText>
          <ThemedText style={[styles.menuAciklama, { color: t.textSecondary }]}>{aciklama}</ThemedText>
        </View>
        <ThemedText style={[styles.ok, { color: t.primaryText }]}>›</ThemedText>
      </PanelDugme>
    </Link>
  );
}

export default function AnaSayfa() {
  const t = useTheme();
  return (
    <Ekran>
      <Belir>
        <Panel style={styles.hero}>
          <View style={styles.heroUst}>
            <IlkYardimIsareti boyut={64} />
            <Etiket>Takım 2 · Kampüs Sağlık</Etiket>
          </View>
          <ThemedText style={styles.heroBaslik}>
            İlk yardım bilgisi,{'\n'}
            <ThemedText style={[styles.heroBaslik, { color: t.primary }]}>her an yanınızda.</ThemedText>
          </ThemedText>
          <ThemedText style={[styles.heroAlt, { color: t.textSecondary }]}>
            Kampüste karşılaşabileceğiniz durumlar için adım adım ilk yardım kartları, sağlık birimi bilgisi ve
            kartlara dayanarak yanıt veren bir asistan.
          </ThemedText>
          <Link href="/sor" asChild>
            <GradientDugme>
              <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>💬  Asistana Sor</ThemedText>
            </GradientDugme>
          </Link>
        </Panel>
      </Belir>

      <Belir sira={1}>
        <BolumBasligi>Hızlı erişim</BolumBasligi>
      </Belir>
      <Belir sira={2}>
        <MenuKarti
          href="/cards"
          ikon="🩹"
          baslik="İlk Yardım Kartları"
          aciklama="Burkulma, yanık, bayılma ve daha fazlası"
        />
      </Belir>
      <Belir sira={3}>
        <MenuKarti href="/sor" ikon="💬" baslik="Soru Sor" aciklama="Kartlara dayanarak yanıt veren asistan" />
      </Belir>
      <Belir sira={4}>
        <MenuKarti href="/videolar" ikon="🎬" baslik="Videolar" aciklama="Bir dakikalık ilk yardım videoları" />
      </Belir>

      <Belir sira={5}>
        <BolumBasligi>Sağlık birimi</BolumBasligi>
      </Belir>
      <Belir sira={6}>
        <Panel style={styles.birim}>
          <ThemedText style={styles.birimBaslik}>🏥  {birim.ad}</ThemedText>
          <View style={styles.birimSatirlar}>
            <ThemedText style={[styles.birimSatir, { color: t.textSecondary }]}>🕘  {birim.saatler}</ThemedText>
            <ThemedText style={[styles.birimSatir, { color: t.textSecondary }]}>📍  {birim.konum}</ThemedText>
          </View>
          {birimNumarasi !== '' && (
            <GradientDugme onPress={birimiAra}>
              <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>📞  Sağlık Birimini Ara</ThemedText>
            </GradientDugme>
          )}
        </Panel>
      </Belir>

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { padding: 24, gap: 14 },
  heroUst: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  heroBaslik: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.6 },
  heroAlt: { fontSize: 15.5, lineHeight: 24 },
  dugmeMetin: { fontSize: 16, fontWeight: '700' },
  menuKarti: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  ikonKutu: {
    width: 50,
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ikon: { fontSize: 24, lineHeight: 30 },
  menuBaslik: { fontSize: 17, fontWeight: '700' },
  menuAciklama: { fontSize: 14, lineHeight: 20 },
  ok: { fontSize: 28, lineHeight: 30, fontWeight: '600' },
  birim: { gap: 12 },
  birimBaslik: { fontSize: 17, fontWeight: '700' },
  birimSatirlar: { gap: 4 },
  birimSatir: { fontSize: 14.5, lineHeight: 21 },
});
