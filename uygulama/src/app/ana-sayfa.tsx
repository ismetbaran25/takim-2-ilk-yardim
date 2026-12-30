import { Link, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { BolumBasligi, Belir, Ekran, IlkYardimIsareti, PanelDugme, Suzul } from '@/components/arayuz';
import AcilSerit from '@/components/AcilSerit';
import AramaRehberi from '@/components/AramaRehberi';
import BirimDurumu from '@/components/BirimDurumu';
import GununIpucu from '@/components/GununIpucu';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { useTheme } from '@/hooks/use-theme';
import { birim, birimiAra, birimNumarasi } from '@/lib/birim';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';

/** renk: ikon kutusunun rengi (tanıtım sitesindeki gibi her bölümün kendi rengi var). */
type Bolum = { href: Href; ikon: string; baslik: string; aciklama: string; renk: string };

/**
 * Kutunun üst köşesinden yayılan, bölüm renginde hafif zemin (yazının okunaklılığını bozmayacak kadar açık).
 * Yüksek kontrastta renk geçişi yapılmaz.
 */
function renkliZemin(renk: string, guc: number, kontrast: boolean): ViewStyle {
  if (kontrast) return {};
  const alfa = Math.round(guc * 255)
    .toString(16)
    .padStart(2, '0');
  return { backgroundImage: `linear-gradient(160deg, ${renk}${alfa} 0%, transparent 65%)` };
}

/** Bölümün renginde, hafif geçişli ikon kutusu. */
function IkonKutu({ ikon, renk }: { ikon: string; renk: string }) {
  const { kontrast } = useAyarlar();
  return (
    <View
      style={[
        styles.ikonKutu,
        kontrast
          ? { backgroundColor: `${renk}2E`, borderColor: renk, borderWidth: 1.5 }
          : { backgroundColor: `${renk}2E`, backgroundImage: `linear-gradient(135deg, ${renk}59, ${renk}1A)`, borderColor: `${renk}73` },
      ]}>
      <ThemedText style={styles.ikon}>{ikon}</ThemedText>
    </View>
  );
}

// Hızlı erişimde görünen üç bölüm; diğerleri "Diğer" klasörünün içinde.
const ONE_CIKANLAR: Bolum[] = [
  { href: '/sor', ikon: '💬', baslik: 'Soru Sor', aciklama: 'Kartlara dayanarak yanıt veren asistan', renk: '#DC2626' },
  { href: '/saglik-karti', ikon: '🪪', baslik: 'Sağlık Kartım', aciklama: 'Alerji, kan grubu ve acil durum kişisi', renk: '#E11D48' },
  { href: '/agri-haritasi', ikon: '🧍', baslik: 'Ağrı Haritası', aciklama: 'Ağrıyan yeri seçin, öneri alın', renk: '#EA580C' },
];
const KLASOR: Bolum[] = [
  { href: '/cards', ikon: '🩹', baslik: 'Kartlar', aciklama: 'İlk yardım kartları', renk: '#DC2626' },
  { href: '/reels', ikon: '📱', baslik: 'Reels', aciklama: 'Kaydırarak izlenen kısa videolar', renk: '#DB2777' },
  { href: '/canta-kontrol', ikon: '🧰', baslik: 'Çanta Kontrolü', aciklama: 'Çantanın fotoğrafını çekin, eksikleri görün', renk: '#0D9488' },
  { href: '/duyurular', ikon: '📢', baslik: 'Duyurular', aciklama: 'Kampüs sağlık birimi duyuruları', renk: '#D97706' },
  { href: '/videolar', ikon: '🎬', baslik: 'Videolar', aciklama: 'YouTube Shorts videolarımız', renk: '#7C3AED' },
  { href: '/sss', ikon: '❓', baslik: 'Sık sorulan sorular', aciklama: 'Uygulama hakkında merak edilenler', renk: '#0284C7' },
];

// Hızlı erişimin altındaki "Oyunlar" bölümü: her oyun ayrı kutu, dokununca o oyun açık gelir.
const OYUNLAR: Bolum[] = [
  { href: '/oyunlar?oyun=yapilir', ikon: '✅', baslik: 'Yapılır mı?', aciklama: 'Doğru mu, yanlış mı; seriyi yakala', renk: '#16A34A' },
  { href: '/oyunlar?oyun=vaka', ikon: '🧠', baslik: 'Sen olsan?', aciklama: 'Durumu oku, doğru davranışı seç', renk: '#2563EB' },
  { href: '/oyunlar?oyun=hikaye', ikon: '🎭', baslik: 'Hikâye oyunu', aciklama: '5 hikâye: sahne sahne karar ver', renk: '#9333EA' },
];

function OyunKutusu({ href, ikon, baslik, aciklama, renk }: Bolum) {
  const t = useTheme();
  const c = useCeviri();
  const { kontrast } = useAyarlar();
  return (
    <Link href={href} asChild>
      <PanelDugme
        style={StyleSheet.flatten([styles.oyunKutu, renkliZemin(renk, 0.18, kontrast)])}
        accessibilityLabel={c(baslik)}
        accessibilityHint={c(aciklama)}>
        <IkonKutu ikon={ikon} renk={renk} />
        <ThemedText style={styles.oyunBaslik} numberOfLines={3}>
          {c(baslik)}
        </ThemedText>
        <ThemedText style={[styles.oyunAciklama, { color: t.textSecondary }]} numberOfLines={3}>
          {c(aciklama)}
        </ThemedText>
      </PanelDugme>
    </Link>
  );
}

// Hızlı erişim kutusu; açıklama ekran okuyucuya ipucu olarak verilir.
function MenuKarti({ href, ikon, baslik, aciklama, renk, genislik }: Bolum & { genislik: ViewStyle }) {
  const c = useCeviri();
  const { kontrast } = useAyarlar();
  return (
    <Link href={href} asChild>
      <PanelDugme
        style={StyleSheet.flatten([styles.menuKarti, genislik, renkliZemin(renk, 0.12, kontrast)])}
        accessibilityLabel={c(baslik)}
        accessibilityHint={c(aciklama)}>
        <IkonKutu ikon={ikon} renk={renk} />
        <ThemedText style={styles.menuBaslik} numberOfLines={3}>
          {c(baslik)}
        </ThemedText>
      </PanelDugme>
    </Link>
  );
}

// "Diğer" klasörü: içindeki bölümlerin simgeleri küçük bir ızgarada önizlenir; dokununca açılır/kapanır.
function KlasorKutusu({ acik, degistir }: { acik: boolean; degistir: () => void }) {
  const t = useTheme();
  const c = useCeviri();
  return (
    <PanelDugme
      onPress={degistir}
      accessibilityRole="button"
      accessibilityState={{ expanded: acik }}
      accessibilityLabel={c('Diğer')}
      accessibilityHint={c('Diğer bölümleri göster')}
      style={StyleSheet.flatten([
        styles.menuKarti,
        styles.dortlu,
        acik && { borderColor: t.primary, backgroundColor: t.primarySoft },
      ])}>
      <View
        style={[
          styles.ikonKutu,
          styles.klasorOnizleme,
          { backgroundColor: acik ? t.primary : t.primarySoft, borderColor: t.primaryBorder },
        ]}>
        {KLASOR.slice(0, 4).map((b) => (
          <ThemedText key={b.baslik} sabitBoyut style={styles.klasorMiniIkon}>
            {b.ikon}
          </ThemedText>
        ))}
      </View>
      <ThemedText style={styles.menuBaslik} numberOfLines={2}>
        {`${acik ? '▾' : '▸'} ${c('Diğer')}`}
      </ThemedText>
    </PanelDugme>
  );
}

export default function AnaSayfa() {
  const t = useTheme();
  const c = useCeviri();
  const [klasorAcik, setKlasorAcik] = useState(false);
  return (
    <Ekran>
      {/* Her zaman en üstte: 112 şeridi (aramadan önce onay ister) */}
      <Belir>
        <AcilSerit />
      </Belir>

      {/* 112'yi ararken ne söylenir? (dokununca açılır) */}
      <Belir>
        <AramaRehberi />
      </Belir>

      {/* Kırmızı giriş bloğu */}
      <Belir>
        <View style={[styles.hero, { backgroundColor: t.primary, backgroundImage: `${t.heroIsik}, ${t.gradient}`, boxShadow: t.heroShadow }]}>
          <View style={styles.heroUst}>
            <View style={styles.heroEtiket}>
              <View style={[styles.heroNokta, { backgroundColor: t.onPrimary }]} />
              <ThemedText style={[styles.heroEtiketMetin, { color: t.onPrimary }]}>{c('Takım 2 · Kampüs Sağlık')}</ThemedText>
            </View>
            <Suzul>
              <IlkYardimIsareti boyut={52} ters />
            </Suzul>
          </View>
          <ThemedText style={[styles.heroBaslik, { color: t.onPrimary }]}>
            {c('İlk yardım bilgisi,\nher an yanınızda.')}
          </ThemedText>
          <ThemedText style={styles.heroAlt}>
            {c('Adım adım ilk yardım kartları, sağlık birimi bilgisi ve kartlara dayanarak yanıt veren asistan.')}
          </ThemedText>
          <Link href="/sor" asChild>
            <Pressable style={StyleSheet.flatten([styles.heroDugme, { backgroundColor: t.onPrimary }])}>
              {/* Düğme zemini her temada beyaz; yazı koyu renkte kalır ki iki modda da okunsun.
                  Stil tek nesne olarak verilir: Link asChild (Slot), stil fonksiyonunu ve stil dizisini aktarmıyor, zemin kayboluyordu. */}
              <ThemedText style={[styles.heroDugmeMetin, { color: '#1F2937' }]}>{c('💬  Asistana Sor')}</ThemedText>
            </Pressable>
          </Link>
        </View>
      </Belir>

      <Belir sira={1}>
        <GununIpucu />
      </Belir>

      <Belir sira={2}>
        <BolumBasligi>{c('Hızlı erişim')}</BolumBasligi>
      </Belir>
      <Belir sira={3}>
        <View style={styles.hizliIzgara}>
          {ONE_CIKANLAR.map((b) => (
            <MenuKarti key={b.baslik} {...b} genislik={styles.dortlu} />
          ))}
          <KlasorKutusu acik={klasorAcik} degistir={() => setKlasorAcik((a) => !a)} />
        </View>
      </Belir>

      {klasorAcik && (
        <Belir>
          <View style={[styles.klasorIc, { backgroundColor: t.primarySoft, borderColor: t.primaryBorder }]}>
            <ThemedText style={[styles.klasorBaslik, { color: t.primaryText }]}>{`📁  ${c('Diğer')}`}</ThemedText>
            <View style={styles.hizliIzgara}>
              {KLASOR.map((b) => (
                <MenuKarti key={b.baslik} {...b} genislik={styles.uclu} />
              ))}
            </View>
          </View>
        </Belir>
      )}

      <Belir sira={4}>
        <View style={styles.oyunBaslikSatir}>
          <BolumBasligi>{c('Oyunlar')}</BolumBasligi>
          <Link href="/oyunlar" asChild>
            <Pressable accessibilityRole="link">
              <ThemedText style={[styles.tumu, { color: t.primaryText }]}>{c('Rozetler ve hatalar ›')}</ThemedText>
            </Pressable>
          </Link>
        </View>
      </Belir>
      <Belir sira={5}>
        <View style={styles.hizliIzgara}>
          {OYUNLAR.map((o) => (
            <OyunKutusu key={o.baslik} {...o} />
          ))}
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

      {/* En altta: bölgedeki sağlık kuruluşları haritası */}
      <Belir sira={9}>
        <Link href="/saglik-kuruluslari" asChild>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={c('Bölgenizdeki sağlık kuruluşları')}
            style={({ pressed }) => [
              styles.kurulusKart,
              {
                backgroundColor: t.backgroundElement,
                borderColor: t.primaryBorder,
                boxShadow: t.panelShadow,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}>
            <View style={[styles.kurulusIkon, { backgroundColor: t.primary, backgroundImage: t.gradient }]}>
              <ThemedText sabitBoyut style={styles.kurulusIkonMetin}>🗺️</ThemedText>
            </View>
            <View style={styles.flex}>
              <ThemedText style={styles.kurulusBaslik}>{c('Bölgenizdeki sağlık kuruluşları')}</ThemedText>
              <ThemedText style={[styles.kurulusAlt, { color: t.textSecondary }]}>
                {c('Alanya · hastane, aile sağlığı merkezi, eczane haritası')}
              </ThemedText>
            </View>
            <ThemedText style={[styles.kurulusOk, { color: t.primary }]}>›</ThemedText>
          </Pressable>
        </Link>
      </Belir>

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  oyunBaslikSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  tumu: { fontSize: 14, fontWeight: '700' },
  oyunKutu: { flexBasis: '30%', flexGrow: 1, minWidth: 96, padding: 12, gap: 6, borderRadius: 18, alignItems: 'flex-start' },
  oyunBaslik: { fontSize: 14.5, lineHeight: 19, fontWeight: '800' },
  oyunAciklama: { fontSize: 12.5, lineHeight: 17 },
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
  heroBaslik: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.2 },
  heroAlt: { fontSize: 15, lineHeight: 22, color: '#FEE2E2' },
  heroDugme: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
    boxShadow: '0px 14px 30px -12px rgba(0, 0, 0, 0.45)',
  },
  heroDugmeMetin: { fontSize: 16, fontWeight: '800' },
  kurulusKart: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1.5, borderRadius: 20, padding: 14 },
  kurulusIkon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  kurulusIkonMetin: { fontSize: 26, lineHeight: 32 },
  kurulusBaslik: { fontSize: 16.5, fontWeight: '800' },
  kurulusAlt: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  kurulusOk: { fontSize: 28, lineHeight: 30, fontWeight: '700' },
  hizliIzgara: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  menuKarti: { flexGrow: 1, alignItems: 'center', gap: 6, paddingVertical: 12, paddingHorizontal: 4, borderRadius: 16 },
  dortlu: { flexBasis: '22%', maxWidth: '25%' },
  uclu: { flexBasis: '30%', maxWidth: '33%' },
  klasorOnizleme: { flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', padding: 2 },
  klasorMiniIkon: { fontSize: 11, lineHeight: 15, width: 16, textAlign: 'center' },
  klasorIc: { borderWidth: 1, borderRadius: 20, padding: 12, gap: 10 },
  klasorBaslik: { fontSize: 13, fontWeight: '800', letterSpacing: 0.3 },
  ikonKutu: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ikon: { fontSize: 19, lineHeight: 24 },
  menuBaslik: { fontSize: 12.5, lineHeight: 16, fontWeight: '700', textAlign: 'center' },
  birim: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 22, padding: 16 },
  birimBilgi: { flex: 1, gap: 6 },
  birimBaslik: { fontSize: 16.5, fontWeight: '700' },
  birimSatir: { fontSize: 14, lineHeight: 20 },
  birimDetay: { fontSize: 13.5, fontWeight: '700' },
  araDugme: { borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  araMetin: { fontSize: 15, fontWeight: '800' },
});
