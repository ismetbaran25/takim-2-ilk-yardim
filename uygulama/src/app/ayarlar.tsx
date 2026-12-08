// src/app/ayarlar.tsx
// Ayarlar: koyu mod ve yaşlılar için büyük yazı. Seçimler anında tüm uygulamaya uygulanır ve bu cihazda hatırlanır.
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { Belir, BolumBasligi, Ekran, Etiket, Panel } from '@/components/arayuz';
import DilSecici from '@/components/DilSecici';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { useTheme } from '@/hooks/use-theme';
import { YAZI_SECENEKLERI, useAyarlar, useCeviri } from '@/lib/ayarlar';

export default function Ayarlar() {
  const t = useTheme();
  const { secim, sec, koyu, koyuSec } = useAyarlar();
  const c = useCeviri();
  const buyukAcik = secim !== 'normal';

  return (
    <Ekran>
      <Belir>
        <Panel style={styles.panel}>
          <Etiket>{c('Kampüs Sağlık Asistanı')}</Etiket>
          <ThemedText style={styles.baslik}>{c('Ayarlar')}</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            {c('Seçimleriniz bütün ekranlara hemen uygulanır ve bu cihazda hatırlanır.')}
          </ThemedText>
        </Panel>
      </Belir>

      <Belir sira={1}>
        <BolumBasligi>{`🌐  ${c('Dil / Language')}`}</BolumBasligi>
      </Belir>
      <Belir sira={1}>
        <DilSecici />
      </Belir>

      <Belir sira={1}>
        <BolumBasligi>{c('Görünüm')}</BolumBasligi>
      </Belir>
      <Belir sira={1}>
        <Pressable
          onPress={() => koyuSec(!koyu)}
          accessibilityRole="switch"
          accessibilityState={{ checked: koyu }}
          accessibilityLabel={c('Koyu mod')}
          style={({ pressed }) => [
            styles.anahtarKart,
            {
              backgroundColor: koyu ? t.primarySoft : t.backgroundElement,
              borderColor: koyu ? t.primary : t.border,
              boxShadow: t.panelShadow,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}>
          <View style={[styles.ikonKutu, { backgroundColor: koyu ? t.primary : t.primarySoft }]}>
            <ThemedText style={styles.ikon}>{koyu ? '🌙' : '☀️'}</ThemedText>
          </View>
          <View style={styles.flex}>
            <ThemedText style={styles.anahtarBaslik}>{c('Koyu mod')}</ThemedText>
            <ThemedText style={[styles.anahtarAlt, { color: t.textSecondary }]}>
              {c('Karanlıkta göz yormayan koyu renkler. Kırmızı acil renkleri aynı kalır.')}
            </ThemedText>
          </View>
          <Switch value={koyu} onValueChange={koyuSec} trackColor={{ false: '#D1D5DB', true: t.primary }} thumbColor="#FFFFFF" />
        </Pressable>
      </Belir>

      <Belir sira={2}>
        <Pressable
          onPress={() => sec(buyukAcik ? 'normal' : 'buyuk')}
          accessibilityRole="switch"
          accessibilityState={{ checked: buyukAcik }}
          accessibilityLabel={c('Büyük yazı modu (yaşlılar için)')}
          style={({ pressed }) => [
            styles.anahtarKart,
            {
              backgroundColor: buyukAcik ? t.primarySoft : t.backgroundElement,
              borderColor: buyukAcik ? t.primary : t.border,
              boxShadow: t.panelShadow,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}>
          <View style={[styles.ikonKutu, { backgroundColor: buyukAcik ? t.primary : t.primarySoft }]}>
            <ThemedText style={styles.ikon}>👓</ThemedText>
          </View>
          <View style={styles.flex}>
            <ThemedText style={styles.anahtarBaslik}>{c('Büyük yazı modu')}</ThemedText>
            <ThemedText style={[styles.anahtarAlt, { color: t.textSecondary }]}>
              {c('Yaşlılar ve görme zorluğu yaşayanlar için bütün yazıları büyütür.')}
            </ThemedText>
          </View>
          <Switch
            value={buyukAcik}
            onValueChange={(acik) => sec(acik ? 'buyuk' : 'normal')}
            trackColor={{ false: '#D1D5DB', true: t.primary }}
            thumbColor="#FFFFFF"
          />
        </Pressable>
      </Belir>

      <Belir sira={3}>
        <BolumBasligi>{c('Yazı boyutu')}</BolumBasligi>
      </Belir>
      <Belir sira={4}>
        <View style={styles.secenekler}>
          {YAZI_SECENEKLERI.map((s) => {
            const secili = secim === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => sec(s.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: secili }}
                accessibilityLabel={c('Yazı boyutu: {ad}', { ad: c(s.ad) })}
                style={({ pressed }) => [
                  styles.secenek,
                  {
                    backgroundColor: secili ? t.primary : t.backgroundElement,
                    borderColor: secili ? t.primary : t.border,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                ]}>
                {/* "Aa" önizlemesi ölçekten bağımsız, sabit boyutlarda gösterilir. */}
                <ThemedText
                  sabitBoyut
                  style={[styles.aa, { fontSize: 18 * s.olcek, lineHeight: 24 * s.olcek, color: secili ? t.onPrimary : t.text }]}>
                  Aa
                </ThemedText>
                <ThemedText style={[styles.secenekAd, { color: secili ? t.onPrimary : t.text }]}>{c(s.ad)}</ThemedText>
              </Pressable>
            );
          })}
        </View>
      </Belir>

      <Belir sira={5}>
        <Panel style={styles.onizleme}>
          <ThemedText style={[styles.onizlemeEtiket, { color: t.textSecondary }]}>{c('Önizleme')}</ThemedText>
          <ThemedText style={styles.onizlemeBaslik}>{c('Burun kanaması')}</ThemedText>
          <ThemedText style={styles.onizlemeMetin}>
            {c('Kişiyi oturtun, başını hafifçe öne eğin ve burnun yumuşak kısmını 10 dakika sıkın.')}
          </ThemedText>
        </Panel>
      </Belir>

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  panel: { padding: 22, gap: 10 },
  baslik: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 },
  aciklama: { fontSize: 14.5, lineHeight: 21 },
  anahtarKart: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1.5, borderRadius: 20, padding: 16 },
  ikonKutu: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  ikon: { fontSize: 24, lineHeight: 30 },
  anahtarBaslik: { fontSize: 17, fontWeight: '800' },
  anahtarAlt: { fontSize: 13.5, lineHeight: 19, marginTop: 2 },
  secenekler: { flexDirection: 'row', gap: 10 },
  secenek: { flex: 1, borderWidth: 1, borderRadius: 16, paddingVertical: 14, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  aa: { fontWeight: '900' },
  secenekAd: { fontSize: 13.5, fontWeight: '700' },
  onizleme: { gap: 6 },
  onizlemeEtiket: { fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  onizlemeBaslik: { fontSize: 18, lineHeight: 24, fontWeight: '800' },
  onizlemeMetin: { fontSize: 16, lineHeight: 24 },
});
