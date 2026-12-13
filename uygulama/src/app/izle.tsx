// src/app/izle.tsx
// Tam ekran Reels oynatıcı: TikTok/Reels gibi her video bir sayfa; yukarı-aşağı kaydırınca sonrakine geçer.
// Yalnızca ekrandaki video oynar. Web'de: dokun = duraklat/oynat, ↑/↓ tuşları = önceki/sonraki, Esc = kapat.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import ReelOynatici from '@/components/ReelOynatici';
import { ThemedText } from '@/components/themed-text';
import { reelSirasiAl } from '@/data/videolar';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';

type Reel = ReturnType<typeof reelSirasiAl>[number];
const WEB = Platform.OS === 'web';

export default function Izle() {
  const router = useRouter();
  const { i } = useLocalSearchParams<{ i?: string }>();
  const { width, height } = useWindowDimensions();
  // Reels ekranıyla aynı liste: yalnızca seçili dildeki videolar.
  const reelSirasi = reelSirasiAl(useAyarlar().dil);
  const baslangic = Math.min(Math.max(Number(i) || 0, 0), Math.max(reelSirasi.length - 1, 0));

  const [aktif, setAktif] = useState(baslangic);
  const [durdu, setDurdu] = useState(false);
  const [sessiz, setSessiz] = useState(true);
  const liste = useRef<FlatList<Reel>>(null);
  const c = useCeviri();

  // Masaüstünde video telefon ekranı oranında (9:16) ortada durur.
  const videoGenislik = Math.min(width, Math.round((height * 9) / 16));

  function kapat() {
    if (router.canGoBack()) router.back();
    else router.replace('/reels');
  }

  function git(n: number) {
    if (n < 0 || n >= reelSirasi.length) return;
    liste.current?.scrollToIndex({ index: n, animated: true });
  }

  function kaydirildi(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const n = Math.round(e.nativeEvent.contentOffset.y / height);
    if (n !== aktif && n >= 0 && n < reelSirasi.length) {
      setAktif(n);
      setDurdu(false);
    }
  }

  // Web'de klavye: ↑/↓ önceki/sonraki, boşluk duraklat, M ses, Esc kapat.
  useEffect(() => {
    if (!WEB) return;
    function tus(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        git(aktif + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        git(aktif - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setDurdu((d) => !d);
      } else if (e.key === 'm' || e.key === 'M') {
        setSessiz((s) => !s);
      } else if (e.key === 'Escape') {
        kapat();
      }
    }
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  });

  if (reelSirasi.length === 0) {
    return (
      <View style={[styles.ekran, styles.orta]}>
        <ThemedText style={styles.beyaz}>{c('Henüz video yok.')}</ThemedText>
        <Pressable onPress={kapat} style={styles.bosKapat}>
          <ThemedText style={styles.beyaz}>{c('Geri dön')}</ThemedText>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.ekran}>
      <FlatList
        ref={liste}
        data={reelSirasi}
        keyExtractor={(r) => r.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        initialScrollIndex={baslangic}
        getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
        onScroll={kaydirildi}
        scrollEventThrottle={16}
        renderItem={({ item, index }) => {
          const buVideo = index === aktif;
          return (
            <View style={[styles.sayfa, { height }]}>
              <View style={{ width: videoGenislik, height }}>
                {buVideo ? (
                  <ReelOynatici videoId={item.id} baslik={item.baslik} oynat={!durdu} sessiz={sessiz} />
                ) : (
                  <Image
                    source={{ uri: `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg` }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                  />
                )}

                {/* Web'de oynatıcının üstündeki şeffaf katman: kaydırma listeye gider, dokunma duraklatır. */}
                {WEB && (
                  <Pressable
                    onPress={() => setDurdu((d) => !d)}
                    accessibilityLabel={durdu ? c('Oynat') : c('Duraklat')}
                    style={[StyleSheet.absoluteFill, styles.orta]}>
                    {buVideo && durdu && (
                      <View style={styles.buyukOynat}>
                        <ThemedText style={styles.buyukOynatIkon}>▶</ThemedText>
                      </View>
                    )}
                  </Pressable>
                )}

                {/* Alt bilgi: kategori, başlık, açıklama, sağlık uyarısı */}
                <View style={styles.alt} pointerEvents="none">
                  <View style={styles.kategori}>
                    <ThemedText style={styles.kategoriMetin}>{item.kategori ? c(item.kategori) : ''}</ThemedText>
                  </View>
                  <ThemedText style={styles.baslik}>{item.baslik}</ThemedText>
                  <ThemedText style={styles.aciklama}>{item.aciklama}</ThemedText>
                  <ThemedText style={styles.uyari}>
                    {c("⚠️ Bu uygulama tanı veya tedavi önermez. Acil durumda hemen 112'yi arayın.")}
                  </ThemedText>
                </View>
              </View>
            </View>
          );
        }}
      />

      {/* Üst çubuk */}
      <View style={styles.ust} pointerEvents="box-none">
        <Pressable onPress={kapat} accessibilityRole="button" accessibilityLabel={c('Kapat')} style={styles.yuvarlak}>
          <ThemedText style={styles.yuvarlakIkon}>✕</ThemedText>
        </Pressable>
        <ThemedText style={styles.ustBaslik}>
          Reels · {aktif + 1}/{reelSirasi.length}
        </ThemedText>
        <View style={styles.yuvarlakBos} />
      </View>

      {/* Sağ düğmeler: ses ve (web'de) önceki/sonraki */}
      {WEB && (
        <View style={styles.sag} pointerEvents="box-none">
          <Pressable
            onPress={() => setSessiz((s) => !s)}
            accessibilityRole="button"
            accessibilityLabel={sessiz ? c('Sesi aç') : c('Sesi kapat')}
            style={styles.yuvarlak}>
            <ThemedText style={styles.yuvarlakIkon}>{sessiz ? '🔇' : '🔊'}</ThemedText>
          </Pressable>
          <Pressable
            onPress={() => git(aktif - 1)}
            disabled={aktif === 0}
            accessibilityRole="button"
            accessibilityLabel={c('Önceki video')}
            style={[styles.yuvarlak, aktif === 0 && styles.soluk]}>
            <ThemedText style={styles.yuvarlakIkon}>▲</ThemedText>
          </Pressable>
          <Pressable
            onPress={() => git(aktif + 1)}
            disabled={aktif === reelSirasi.length - 1}
            accessibilityRole="button"
            accessibilityLabel={c('Sonraki video')}
            style={[styles.yuvarlak, aktif === reelSirasi.length - 1 && styles.soluk]}>
            <ThemedText style={styles.yuvarlakIkon}>▼</ThemedText>
          </Pressable>
        </View>
      )}

      {WEB && sessiz && (
        <Pressable onPress={() => setSessiz(false)} style={styles.sesIpucu} accessibilityRole="button">
          <ThemedText style={styles.sesIpucuMetin}>{c('🔇 Video sessiz başladı · sesi açmak için dokunun')}</ThemedText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: '#000' },
  orta: { alignItems: 'center', justifyContent: 'center' },
  beyaz: { color: '#fff' },
  bosKapat: { marginTop: 16, padding: 12 },
  sayfa: { width: '100%', alignItems: 'center', backgroundColor: '#000' },
  buyukOynat: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyukOynatIkon: { color: '#fff', fontSize: 32, lineHeight: 38, marginLeft: 5 },
  alt: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 22,
    gap: 6,
    backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 100%)',
  },
  kategori: { alignSelf: 'flex-start', backgroundColor: '#DC2626', borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 },
  kategoriMetin: { color: '#fff', fontSize: 12, fontWeight: '800' },
  baslik: { color: '#fff', fontSize: 17, lineHeight: 22, fontWeight: '800', paddingRight: 56 },
  aciklama: { color: 'rgba(255,255,255,0.85)', fontSize: 13.5, lineHeight: 19, paddingRight: 56 },
  uyari: { color: 'rgba(255,255,255,0.7)', fontSize: 11.5, lineHeight: 16, marginTop: 4 },
  ust: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingHorizontal: 14,
  },
  ustBaslik: { color: '#fff', fontSize: 16, fontWeight: '800' },
  yuvarlak: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  yuvarlakBos: { width: 44 },
  yuvarlakIkon: { color: '#fff', fontSize: 17, lineHeight: 22 },
  soluk: { opacity: 0.35 },
  sag: { position: 'absolute', right: 14, top: '38%', gap: 12 },
  sesIpucu: {
    position: 'absolute',
    top: 104,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  sesIpucuMetin: { color: '#fff', fontSize: 13, fontWeight: '700' },
});
