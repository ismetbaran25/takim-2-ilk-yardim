import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import AcilUyari from '@/components/AcilUyari';
import { BolumBasligi, Belir, Ekran, Etiket, PanelDugme } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { ceviriVar, kartiCevir, kartlar } from '@/data/kartlar';
import benzerler from '@/data/benzerler.json';
import { ciddiVakalar } from '@/data/ciddiVakalar';
import { useTheme } from '@/hooks/use-theme';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';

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
      const bk = baslik.toLowerCase();
      // Başlıklar dört dilde tanınır (Türkçe asıl; İngilizce, Almanca, Rusça çeviriler).
      if (b.startsWith('ne yapılmaz') || /^(what not|was nicht|чего не)/.test(bk))
        return { baslik, govde, ton: 'warning', ikon: '⛔' };
      if (b.includes('112')) return { baslik, govde, ton: 'danger', ikon: '🚑' };
      if (b.startsWith('ne yapılır') || /^(what to do|was tun|что делать)/.test(bk))
        return { baslik, govde, ton: 'success', ikon: '✅' };
      return { baslik, govde, ton: 'notr', ikon: '' };
    });
}

// "1. ..." ile başlayan satırları numaralı adım olarak, diğerlerini düz metin olarak gösterir.
function Govde({ metin, renk }: { metin: string; renk: string }) {
  const satirlar = metin.split('\n').filter((s) => s.trim() !== '');
  return (
    <View style={styles.adimlar}>
      {satirlar.map((s, i) => {
        const adim = s.match(/^\s*(\d+)\.\s*(.*)$/);
        if (!adim) {
          return (
            <ThemedText key={i} style={styles.metin}>
              {s}
            </ThemedText>
          );
        }
        return (
          <View key={i} style={styles.adim}>
            <View style={[styles.adimNo, { borderColor: renk }]}>
              <ThemedText style={[styles.adimNoMetin, { color: renk }]}>{adim[1]}</ThemedText>
            </View>
            <ThemedText style={[styles.metin, styles.flex]}>{adim[2]}</ThemedText>
          </View>
        );
      })}
    </View>
  );
}

export default function KartDetay() {
  const t = useTheme();
  const c = useCeviri();
  const { dil } = useAyarlar();
  const { id } = useLocalSearchParams<{ id: string }>();
  const asil = kartlar.find((k) => String(k.id) === id);
  // Kart seçili dilde gösterilir (çevirisi yoksa Türkçe).
  const kart = asil ? kartiCevir(asil, dil) : undefined;

  if (!kart) {
    return (
      <Ekran>
        <ThemedText>{c('Kart bulunamadı.')}</ThemedText>
      </Ekran>
    );
  }

  // Çok ciddi vaka kartıysa, adımlardan önce 112 uyarısı gösterilir.
  const ciddiVaka = ciddiVakalar.find((v) => String(v.id) === String(kart.id));

  // Benzer kartlar EmbeddingGemma 2 ile önceden hesaplanır (src/data/benzerler.json).
  // Sıra benzerlik sırasıdır; listede olmayan id'ler atlanır.
  const benzerIdler: string[] = (benzerler as Record<string, string[]>)[String(kart.id)] ?? [];
  const benzerKartlar = benzerIdler
    .map((bid) => kartlar.find((k) => String(k.id) === bid))
    .filter((k) => k !== undefined)
    .map((k) => kartiCevir(k, dil));

  const renk = (ton: Ton) =>
    ton === 'notr'
      ? { kutu: t.backgroundElement, cizgi: t.border, yazi: t.text }
      : { kutu: t[`${ton}Soft`], cizgi: t[ton], yazi: t[ton] };

  return (
    <Ekran>
      <Stack.Screen options={{ title: kart.durum }} />
      <Belir>
        <View style={styles.ust}>
          <Etiket>{c('İlk yardım kartı')}</Etiket>
          <ThemedText style={styles.baslik}>{kart.durum}</ThemedText>
          {asil && ceviriVar(asil, dil) && (
            <ThemedText style={[styles.ceviriNotu, { color: t.textSecondary, borderColor: t.border }]}>
              🌐  {c('Otomatik çeviri, kontrol edilmedi; Türkçe asıl geçerlidir.')}
            </ThemedText>
          )}
        </View>
      </Belir>

      {ciddiVaka && (
        <Belir>
          <AcilUyari vaka={ciddiVaka} kartBaglantisi={false} />
        </Belir>
      )}

      {bolumlere(kart.metin).map((b, i) => {
        const r = renk(b.ton);
        return (
          <Belir key={i} sira={i + 1}>
            <View style={[styles.bolum, { backgroundColor: r.kutu, borderColor: r.cizgi }]}>
              {b.baslik !== '' && (
                <ThemedText style={[styles.bolumBaslik, { color: r.yazi }]}>
                  {b.ikon}  {b.baslik}
                </ThemedText>
              )}
              <Govde metin={b.govde} renk={r.yazi} />
            </View>
          </Belir>
        );
      })}

      <ThemedText style={[styles.kaynak, { color: t.textSecondary }]}>{c('📚  Kaynak: {k}', { k: kart.kaynak })}</ThemedText>

      {benzerKartlar.length > 0 && (
        <>
          <BolumBasligi>{c('Benzer kartlar')}</BolumBasligi>
          {benzerKartlar.map((b, i) => (
            <Belir key={String(b.id)} sira={i + 4}>
              <Link href={`/cards/${b.id}`} asChild>
                <PanelDugme style={styles.benzerKart}>
                  <ThemedText style={styles.benzerAd}>{b.durum}</ThemedText>
                  <ThemedText style={[styles.ok, { color: t.primaryText }]}>›</ThemedText>
                </PanelDugme>
              </Link>
            </Belir>
          ))}
        </>
      )}

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  ust: { gap: 10, marginBottom: 2 },
  baslik: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.6 },
  bolum: { borderRadius: 18, borderWidth: 1, borderLeftWidth: 4, padding: 16, gap: 10 },
  bolumBaslik: { fontSize: 15, fontWeight: '800', letterSpacing: 0.2 },
  adimlar: { gap: 10 },
  adim: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  adimNo: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  adimNoMetin: { fontSize: 13, fontWeight: '800', lineHeight: 16 },
  metin: { fontSize: 16, lineHeight: 25 },
  kaynak: { fontSize: 13, lineHeight: 19 },
  ceviriNotu: { fontSize: 13, lineHeight: 18, borderWidth: 1, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10, alignSelf: 'flex-start' },
  benzerKart: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 16,
  },
  benzerAd: { fontSize: 16, fontWeight: '600' },
  ok: { fontSize: 24, lineHeight: 26, fontWeight: '600' },
});
