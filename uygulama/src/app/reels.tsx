// src/app/reels.tsx
// Reels: takımın kısa videoları üç kategori sütununda. Videoya dokununca tam ekran oynatıcı açılır;
// orada TikTok/Reels gibi yukarı-aşağı kaydırarak sonraki videoya geçilir (src/app/izle.tsx).
// Yeni video eklemek için src/data/videolar.ts'ye link ve kategori (yabancı dilse dil de) yazmak yeterli.
// Sütunlarda yalnızca 🌐 ile seçilen dildeki videolar görünür.
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Belir, Ekran, Etiket, Panel } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { KATEGORILER, reelSirasiAl, videoDili, videolar, type Kategori } from '@/data/videolar';
import { useTheme } from '@/hooks/use-theme';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';

const KATEGORI_IKONU: Record<Kategori, string> = {
  'İlk Yardım': '🩹',
  'Acil Durumlar': '🚑',
  'Evde Bakım': '🏠',
};

function Sutun({ kategori, sira }: { kategori: Kategori; sira: number }) {
  const t = useTheme();
  const c = useCeviri();
  const router = useRouter();
  const { dil } = useAyarlar();
  // Yalnızca 🌐 ile seçilen dildeki videolar.
  const liste = videolar.filter((v) => v.kategori === kategori && videoDili(v) === dil);
  const reelSirasi = reelSirasiAl(dil);

  return (
    <View style={styles.sutun}>
      <Belir sira={sira}>
        <View style={[styles.kategori, { backgroundColor: t.primary, backgroundImage: t.gradient }]}>
          <ThemedText style={[styles.kategoriMetin, { color: t.onPrimary }]} numberOfLines={1}>
            {KATEGORI_IKONU[kategori]} {c(kategori)}
          </ThemedText>
        </View>
      </Belir>

      {liste.length === 0 && (
        <Belir sira={sira + 1}>
          <View style={[styles.reel, styles.yakinda, { borderColor: t.primaryBorder, backgroundColor: t.primarySoft }]}>
            <ThemedText style={styles.yakindaIkon}>🎬</ThemedText>
            <ThemedText style={[styles.yakindaMetin, { color: t.primaryText }]}>{c('Yakında')}</ThemedText>
            {dil !== 'tr' && (
              <ThemedText style={styles.yakindaBaslik}>{c('Bu dilde henüz video yok')}</ThemedText>
            )}
          </View>
        </Belir>
      )}

      {liste.map((v, i) => {
        const sira2 = reelSirasi.findIndex((r) => r.url === v.url && v.url !== '');
        if (sira2 === -1) {
          return (
            <Belir key={v.baslik} sira={sira + i + 1}>
              <View style={[styles.reel, styles.yakinda, { borderColor: t.primaryBorder, backgroundColor: t.primarySoft }]}>
                <ThemedText style={styles.yakindaIkon}>🎬</ThemedText>
                <ThemedText style={[styles.yakindaMetin, { color: t.primaryText }]}>{c('Yakında')}</ThemedText>
                <ThemedText style={styles.yakindaBaslik} numberOfLines={3}>
                  {v.baslik}
                </ThemedText>
              </View>
            </Belir>
          );
        }
        const r = reelSirasi[sira2];
        return (
          <Belir key={v.baslik} sira={sira + i + 1}>
            <Pressable
              onPress={() => router.push({ pathname: '/izle', params: { i: String(sira2) } })}
              accessibilityRole="button"
              accessibilityLabel={c('{b} videosunu izle', { b: v.baslik })}
              style={({ pressed }) => [
                styles.reel,
                { backgroundColor: '#111', boxShadow: t.panelShadow, transform: [{ scale: pressed ? 0.96 : 1 }] },
              ]}>
              <Image
                source={{ uri: `https://i.ytimg.com/vi/${r.id}/hqdefault.jpg` }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
              <View
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.85) 100%)' },
                ]}
              />
              <View style={[styles.oynat, { backgroundColor: 'rgba(220,38,38,0.92)' }]}>
                <ThemedText style={styles.oynatIkon}>▶</ThemedText>
              </View>
              <ThemedText style={styles.reelBaslik} numberOfLines={3}>
                {v.baslik}
              </ThemedText>
            </Pressable>
          </Belir>
        );
      })}
    </View>
  );
}

export default function Reels() {
  const t = useTheme();
  const c = useCeviri();
  return (
    <Ekran>
      <Belir>
        <Panel style={styles.ust}>
          <Etiket>{c('Takım 2 · Reels')}</Etiket>
          <ThemedText style={styles.ustBaslik}>{c('Kaydır, izle, öğren')}</ThemedText>
          <ThemedText style={[styles.ustAciklama, { color: t.textSecondary }]}>
            {c('Bir videoya dokunun; tam ekranda yukarı-aşağı kaydırarak diğer videolara geçin.')}
          </ThemedText>
        </Panel>
      </Belir>

      <View style={styles.sutunlar}>
        {KATEGORILER.map((k, i) => (
          <Sutun key={k} kategori={k} sira={i + 1} />
        ))}
      </View>

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  ust: { padding: 20, gap: 8 },
  ustBaslik: { fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.4 },
  ustAciklama: { fontSize: 14, lineHeight: 20 },
  sutunlar: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  sutun: { flex: 1, gap: 8, minWidth: 0 },
  kategori: { borderRadius: 12, paddingVertical: 8, paddingHorizontal: 6, alignItems: 'center' },
  kategoriMetin: { fontSize: 12.5, fontWeight: '800' },
  reel: { width: '100%', aspectRatio: 9 / 16, borderRadius: 14, overflow: 'hidden' },
  oynat: {
    position: 'absolute',
    top: '38%',
    alignSelf: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  oynatIkon: { color: '#fff', fontSize: 16, lineHeight: 20, marginLeft: 2 },
  reelBaslik: { position: 'absolute', left: 8, right: 8, bottom: 8, color: '#fff', fontSize: 12, lineHeight: 16, fontWeight: '800' },
  yakinda: { borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', padding: 8, gap: 4 },
  yakindaIkon: { fontSize: 26, lineHeight: 32 },
  yakindaMetin: { fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  yakindaBaslik: { fontSize: 11.5, lineHeight: 15, fontWeight: '600', textAlign: 'center' },
});
