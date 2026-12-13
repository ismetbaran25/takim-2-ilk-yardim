// src/app/videolar.tsx
// Takımın YouTube Shorts videoları. Videoya dokununca YouTube'da açılır.
// Yalnızca 🌐 ile seçilen dildeki videolar listelenir (src/data/videolar.ts → dil).
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';
import { Belir, Ekran, Etiket, GradientDugme, Panel } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { izlemeAdresi, KANAL_URL, kapakGorseli, videoDili, videolar, type Video } from '@/data/videolar';
import { useTheme } from '@/hooks/use-theme';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';

function VideoKarti({ video }: { video: Video }) {
  const t = useTheme();
  const c = useCeviri();
  const kapak = kapakGorseli(video.url);
  // Güvenlik: asıl link değil, doğrulanmış kimlikten kurulan YouTube adresi açılır.
  const adres = izlemeAdresi(video.url);

  if (!adres) {
    return (
      <View style={[styles.kart, styles.yakinda, { borderColor: t.primaryBorder, backgroundColor: t.primarySoft }]}>
        <ThemedText style={styles.yakindaIkon}>🎬</ThemedText>
        <ThemedText style={[styles.yakindaEtiket, { color: t.primaryText }]}>{c('Yakında')}</ThemedText>
        <ThemedText style={styles.yakindaBaslik}>{video.baslik}</ThemedText>
        <ThemedText style={[styles.yakindaAciklama, { color: t.textSecondary }]}>{video.aciklama}</ThemedText>
      </View>
    );
  }

  return (
    <Pressable
      onPress={() => Linking.openURL(adres)}
      accessibilityRole="link"
      accessibilityLabel={c("{b} videosunu YouTube'da aç", { b: video.baslik })}
      style={({ pressed }) => [
        styles.kart,
        { backgroundColor: '#111', boxShadow: t.panelShadow, transform: [{ scale: pressed ? 0.97 : 1 }] },
      ]}>
      {kapak && <Image source={{ uri: kapak }} style={StyleSheet.absoluteFill} resizeMode="cover" />}
      {/* Yazının okunması için alttan kararan perde */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.85) 100%)' },
        ]}
      />
      <View style={[styles.shorts, { backgroundColor: t.primary }]}>
        <ThemedText style={styles.shortsMetin}>{c('▶ Shorts')}</ThemedText>
      </View>
      <View style={[styles.oynat, { backgroundColor: t.primary, boxShadow: t.buttonShadow }]}>
        <ThemedText style={styles.oynatIkon}>▶</ThemedText>
      </View>
      <View style={styles.alt}>
        <ThemedText style={styles.baslik} numberOfLines={2}>
          {video.baslik}
        </ThemedText>
        <ThemedText style={styles.aciklama} numberOfLines={2}>
          {video.aciklama}
        </ThemedText>
      </View>
    </Pressable>
  );
}

export default function Videolar() {
  const t = useTheme();
  const c = useCeviri();
  // Yalnızca 🌐 ile seçilen dildeki videolar.
  const { dil } = useAyarlar();
  const liste = videolar.filter((v) => videoDili(v) === dil);
  return (
    <Ekran>
      <Belir>
        <Panel style={styles.ust}>
          <Etiket>{c('Takım 2 · YouTube')}</Etiket>
          <ThemedText style={styles.ustBaslik}>{c('Kısa videolarla ilk yardım')}</ThemedText>
          <ThemedText style={[styles.ustAciklama, { color: t.textSecondary }]}>
            {c("Bir dakikadan kısa videolarla en sık karşılaşılan durumları öğrenin. Videoya dokununca YouTube'da açılır.")}
          </ThemedText>
        </Panel>
      </Belir>

      <View style={styles.izgara}>
        {liste.length === 0 && (
          <ThemedText style={[styles.ustAciklama, { color: t.textSecondary }]}>{c('Bu dilde henüz video yok')}</ThemedText>
        )}
        {liste.map((v, i) => (
          <View key={v.baslik} style={styles.hucre}>
            <Belir sira={i + 1}>
              <VideoKarti video={v} />
            </Belir>
          </View>
        ))}
      </View>

      <Belir sira={liste.length + 1}>
        <GradientDugme onPress={() => Linking.openURL(KANAL_URL)}>
          <ThemedText style={[styles.kanalMetin, { color: t.onPrimary }]}>{c('📺  YouTube kanalımıza gidin')}</ThemedText>
        </GradientDugme>
      </Belir>

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  ust: { padding: 22, gap: 12 },
  ustBaslik: { fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.4 },
  ustAciklama: { fontSize: 14.5, lineHeight: 21 },
  izgara: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  hucre: { width: '48.5%' },
  kart: { width: '100%', aspectRatio: 9 / 16, borderRadius: 20, overflow: 'hidden' },
  shorts: { position: 'absolute', top: 10, left: 10, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 9 },
  shortsMetin: { color: '#fff', fontSize: 11.5, fontWeight: '800' },
  oynat: {
    position: 'absolute',
    top: '42%',
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  oynatIkon: { color: '#fff', fontSize: 22, lineHeight: 26, marginLeft: 3 },
  alt: { position: 'absolute', left: 12, right: 12, bottom: 12, gap: 4 },
  baslik: { color: '#fff', fontSize: 15, lineHeight: 20, fontWeight: '800' },
  aciklama: { color: 'rgba(255,255,255,0.8)', fontSize: 12, lineHeight: 16 },
  yakinda: { borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', padding: 14, gap: 6 },
  yakindaIkon: { fontSize: 34, lineHeight: 42 },
  yakindaEtiket: { fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  yakindaBaslik: { fontSize: 14.5, lineHeight: 19, fontWeight: '700', textAlign: 'center' },
  yakindaAciklama: { fontSize: 12, lineHeight: 16, textAlign: 'center' },
  kanalMetin: { fontSize: 16, fontWeight: '700' },
});
