// Oyunlar sayfasının üstündeki karne: rozetler ve "Şu hatalara dikkat etmelisin" listesi.
// Hatalar oyunlarda yanlış cevap verilince kaydedilir; gösterilen cümle kartın kendi cümlesidir (src/lib/oyunIlerleme.ts).
// Cümle Türkçe kaydedilir, kartın seçilen dildeki çevirisinden gösterilir (src/lib/kartHizalama.ts).
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { kartlar } from '@/data/kartlar';
import { HIKAYELER } from '@/data/oyunHikayeleri';
import { useTheme } from '@/hooks/use-theme';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';
import { kartAdi, kartCumlesiniCevir } from '@/lib/kartHizalama';
import { hatalariTemizle, useOyunIlerleme, type Hata } from '@/lib/oyunIlerleme';

const GOSTERILEN = 3;

type Rozet = { ikon: string; ad: string; aciklama: string; kazanildi: boolean; ilerleme?: string };

/** Bir hatanın kutusu: kart adı, kartın cümlesi ve kaç kez yapıldığı. */
export function HataSatiri({ hata }: { hata: Pick<Hata, 'kartId' | 'cumle' | 'tur'> & { sayi?: number } }) {
  const t = useTheme();
  const c = useCeviri();
  const { dil } = useAyarlar();
  const kart = kartlar.find((k) => String(k.id) === hata.kartId);
  const yapma = hata.tur === 'yapma';
  return (
    <View style={[styles.hata, { borderColor: yapma ? t.danger : t.warning, backgroundColor: yapma ? t.dangerSoft : t.backgroundElement }]}>
      <View style={styles.hataUst}>
        <ThemedText style={[styles.hataKart, { color: t.textSecondary }]} numberOfLines={1}>
          {kart ? kartAdi(hata.kartId, dil) : ''}
        </ThemedText>
        {hata.sayi && hata.sayi > 1 ? <ThemedText style={[styles.hataSayi, { color: t.danger }]}>{c('{n} kez', { n: hata.sayi })}</ThemedText> : null}
      </View>
      <ThemedText style={styles.hataMetin}>
        <ThemedText style={[styles.kalin, { color: yapma ? t.danger : t.success }]}>{yapma ? c('⛔ Yapma: ') : c('✅ Unutma: ')}</ThemedText>
        {kartCumlesiniCevir(hata.kartId, hata.cumle, dil) ?? hata.cumle}
      </ThemedText>
      {kart && (
        <Link href={{ pathname: '/cards/[id]', params: { id: String(kart.id) } }} asChild>
          <Pressable accessibilityRole="link">
            <ThemedText style={[styles.link, { color: t.primaryText }]}>{c('📇  Kartı aç ›')}</ThemedText>
          </Pressable>
        </Link>
      )}
    </View>
  );
}

export default function OyunKarnesi() {
  const t = useTheme();
  const c = useCeviri();
  const ilerleme = useOyunIlerleme();
  const [hepsi, setHepsi] = useState(false);

  const sonuclar = HIKAYELER.map((h) => ilerleme.hikayeler[h.id]);
  const biten = sonuclar.filter(Boolean).length;
  const hatasiz = sonuclar.filter((s) => s && s.dogru === s.toplam).length;
  const rozetler: Rozet[] = [
    { ikon: '📖', ad: 'Hikâye kâşifi', aciklama: 'Bütün hikâyeleri bitir', kazanildi: biten === HIKAYELER.length, ilerleme: `${biten} / ${HIKAYELER.length}` },
    { ikon: '🏅', ad: 'Kampüs Kahramanı', aciklama: 'Bir hikâyeyi hatasız bitir', kazanildi: hatasiz > 0 },
    { ikon: '🌟', ad: 'Kusursuz', aciklama: 'Bütün hikâyeleri hatasız bitir', kazanildi: hatasiz === HIKAYELER.length, ilerleme: `${hatasiz} / ${HIKAYELER.length}` },
    { ikon: '🔥', ad: 'Seri ustası', aciklama: '"Yapılır mı?" oyununda 10 doğru üst üste', kazanildi: ilerleme.enIyiSeri >= 10, ilerleme: `${Math.min(ilerleme.enIyiSeri, 10)} / 10` },
    { ikon: '🧠', ad: 'Vaka çözücü', aciklama: '"Sen olsan ne yapardın?" oyununda 5/5', kazanildi: ilerleme.vakaTam },
  ];
  const kazanilan = rozetler.filter((r) => r.kazanildi).length;

  const hatalar = [...ilerleme.hatalar].sort((a, b) => b.sayi - a.sayi || b.son - a.son);
  const gorunen = hepsi ? hatalar : hatalar.slice(0, GOSTERILEN);

  return (
    <View style={styles.karne}>
      <View style={styles.baslikSatir}>
        <ThemedText style={styles.bolumBaslik}>{c('🏆  Rozetlerin')}</ThemedText>
        <ThemedText style={[styles.kucuk, { color: t.textSecondary }]}>{c('{k} / {n} kazanıldı', { k: kazanilan, n: rozetler.length })}</ThemedText>
      </View>
      <View style={styles.rozetler}>
        {rozetler.map((r) => (
          <View
            key={r.ad}
            accessible
            accessibilityLabel={`${c(r.ad)}: ${c(r.aciklama)}. ${r.kazanildi ? c('Kazanıldı') : c('Henüz kazanılmadı')}${r.ilerleme ? `, ${r.ilerleme}` : ''}`}
            style={[
              styles.rozet,
              { borderColor: r.kazanildi ? t.primary : t.border, backgroundColor: r.kazanildi ? t.primarySoft : t.backgroundElement, opacity: r.kazanildi ? 1 : 0.6 },
            ]}>
            <ThemedText style={[styles.rozetIkon, !r.kazanildi && styles.soluk]} sabitBoyut>
              {r.kazanildi ? r.ikon : '🔒'}
            </ThemedText>
            <ThemedText style={styles.rozetAd} numberOfLines={2}>
              {c(r.ad)}
            </ThemedText>
            <ThemedText style={[styles.rozetAlt, { color: t.textSecondary }]} numberOfLines={3}>
              {r.kazanildi ? c('Kazanıldı!') : c(r.aciklama)}
            </ThemedText>
            {!r.kazanildi && r.ilerleme && <ThemedText style={[styles.rozetIlerleme, { color: t.primaryText }]}>{r.ilerleme}</ThemedText>}
          </View>
        ))}
      </View>

      <View style={styles.baslikSatir}>
        <ThemedText style={styles.bolumBaslik}>{c('⚠️  Şu hatalara dikkat etmelisin')}</ThemedText>
      </View>
      {hatalar.length === 0 ? (
        <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
          {c('Henüz kayıtlı hatan yok. Oyunlarda yanlış cevap verdiğin konular burada toplanır; en çok yaptığın hata en üstte görünür.')}
        </ThemedText>
      ) : (
        <>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            {c('Oyunlarda yanlış yaptığın konular; en çok tekrarlanan en üstte. Yazılar ilk yardım kartlarından.')}
          </ThemedText>
          {gorunen.map((h) => (
            <HataSatiri key={h.kartId + h.cumle} hata={h} />
          ))}
          <View style={styles.altSatir}>
            {hatalar.length > GOSTERILEN && (
              <Pressable onPress={() => setHepsi(!hepsi)} accessibilityRole="button">
                <ThemedText style={[styles.link, { color: t.primaryText }]}>
                  {hepsi ? c('Daha az göster') : c('Tümünü göster ({n})', { n: hatalar.length })}
                </ThemedText>
              </Pressable>
            )}
            <Pressable onPress={hatalariTemizle} accessibilityRole="button">
              <ThemedText style={[styles.link, { color: t.textSecondary }]}>{c('🧹  Listeyi temizle')}</ThemedText>
            </Pressable>
          </View>
        </>
      )}
      <ThemedText style={[styles.not, { color: t.textSecondary }]}>{c('Rozetler ve hatalar yalnızca bu cihazda saklanır.')}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  karne: { gap: 10 },
  baslikSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 4 },
  bolumBaslik: { fontSize: 17, fontWeight: '800' },
  kucuk: { fontSize: 13, fontWeight: '700' },
  rozetler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rozet: { width: '46%', minWidth: 130, flexGrow: 1, borderWidth: 1.5, borderRadius: 14, padding: 10, alignItems: 'center', gap: 2 },
  rozetIkon: { fontSize: 28, lineHeight: 34 },
  soluk: { opacity: 0.7 },
  rozetAd: { fontSize: 13.5, lineHeight: 18, fontWeight: '800', textAlign: 'center' },
  rozetAlt: { fontSize: 11.5, lineHeight: 15, textAlign: 'center' },
  rozetIlerleme: { fontSize: 12, fontWeight: '800', marginTop: 2 },
  aciklama: { fontSize: 14, lineHeight: 20 },
  hata: { borderWidth: 1, borderLeftWidth: 5, borderRadius: 14, padding: 12, gap: 6 },
  hataUst: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  hataKart: { fontSize: 12.5, fontWeight: '700', flexShrink: 1 },
  hataSayi: { fontSize: 12.5, fontWeight: '800' },
  hataMetin: { fontSize: 15, lineHeight: 22 },
  kalin: { fontWeight: '800' },
  link: { fontSize: 14, fontWeight: '700' },
  altSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  not: { fontSize: 12, lineHeight: 17, marginTop: 4 },
});
