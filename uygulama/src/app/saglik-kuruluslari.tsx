// src/app/saglik-kuruluslari.tsx
// Bölgenizdeki sağlık kuruluşları (Alanya): uygulama içi harita + liste.
// Kayıtlar SENTETİKTİR (src/data/saglikKuruluslari.ts); gerçek kuruluşları göstermez.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Belir, Ekran, Etiket, Panel } from '@/components/arayuz';
import KaroHarita from '@/components/KaroHarita';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { ALANYA, TURLER, kuruluslar, type KurulusTuru } from '@/data/saglikKuruluslari';
import { useTheme } from '@/hooks/use-theme';
import { useCeviri } from '@/lib/ayarlar';

export default function SaglikKuruluslari() {
  const t = useTheme();
  const c = useCeviri();
  const [filtre, setFiltre] = useState<KurulusTuru | null>(null);
  const [seciliId, setSeciliId] = useState<string | null>(null);
  const [odak, setOdak] = useState<{ enlem: number; boylam: number; anahtar: number } | null>(null);

  const gorunen = kuruluslar.filter((k) => filtre === null || k.tur === filtre);
  const secili = kuruluslar.find((k) => k.id === seciliId) ?? null;

  function listedenSec(id: string) {
    const k = kuruluslar.find((x) => x.id === id);
    if (!k) return;
    setSeciliId(id);
    setOdak((o) => ({ enlem: k.enlem, boylam: k.boylam, anahtar: (o?.anahtar ?? 0) + 1 }));
  }

  return (
    <Ekran>
      <Belir>
        <Panel style={styles.panel}>
          <Etiket>{`📍 Alanya · ${c('Örnek veri')}`}</Etiket>
          <ThemedText style={styles.baslik}>{c('Bölgenizdeki sağlık kuruluşları')}</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            {c('Haritadaki bir işarete ya da listedeki bir kuruluşa dokunun. Haritayı sürükleyerek gezebilir, + / − ile yakınlaşabilirsiniz.')}
          </ThemedText>
          <View style={[styles.ornekKutu, { backgroundColor: t.warningSoft, borderColor: t.warning }]}>
            <ThemedText style={[styles.ornekMetin, { color: t.warning }]}>
              {c('⚠️ Bu kuruluşlar ders projesi için uydurulmuş örnek kayıtlardır; gerçek değildir. Acil durumda 112’yi arayın.')}
            </ThemedText>
          </View>
        </Panel>
      </Belir>

      {/* Tür süzgeci */}
      <Belir sira={1}>
        <View style={styles.filtreler}>
          {([null, ...(Object.keys(TURLER) as KurulusTuru[])] as (KurulusTuru | null)[]).map((tur) => {
            const aktif = filtre === tur;
            const etiket = tur === null ? c('Tümü') : `${TURLER[tur].ikon} ${c(TURLER[tur].ad)}`;
            return (
              <Pressable
                key={tur ?? 'hepsi'}
                onPress={() => {
                  setFiltre(tur);
                  setSeciliId(null);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: aktif }}
                style={[
                  styles.filtre,
                  {
                    backgroundColor: aktif ? t.primary : t.backgroundElement,
                    borderColor: aktif ? t.primary : t.border,
                  },
                ]}>
                <ThemedText style={[styles.filtreMetin, { color: aktif ? t.onPrimary : t.text }]}>{etiket}</ThemedText>
              </Pressable>
            );
          })}
        </View>
      </Belir>

      <Belir sira={2}>
        <KaroHarita
          merkez={ALANYA}
          isaretler={gorunen.map((k) => ({
            id: k.id,
            enlem: k.enlem,
            boylam: k.boylam,
            ikon: TURLER[k.tur].ikon,
            renk: TURLER[k.tur].renk,
            etiket: k.ad,
          }))}
          seciliId={seciliId}
          sec={setSeciliId}
          odak={odak}
        />
      </Belir>

      {secili && (
        <Belir key={secili.id}>
          <Panel style={[styles.detay, { borderLeftColor: TURLER[secili.tur].renk }]}>
            <View style={styles.detayUst}>
              <ThemedText style={styles.detayIkon}>{TURLER[secili.tur].ikon}</ThemedText>
              <View style={styles.flex}>
                <ThemedText style={[styles.detayTur, { color: TURLER[secili.tur].renk }]}>
                  {c(TURLER[secili.tur].ad).toLocaleUpperCase()}
                </ThemedText>
                <ThemedText style={styles.detayAd}>{secili.ad}</ThemedText>
              </View>
              <Pressable onPress={() => setSeciliId(null)} accessibilityRole="button" accessibilityLabel={c('Kapat')}>
                <ThemedText style={[styles.kapat, { color: t.textSecondary }]}>✕</ThemedText>
              </Pressable>
            </View>
            <ThemedText style={styles.detaySatir}>📍  {secili.adres}</ThemedText>
            <ThemedText style={styles.detaySatir}>🕘  {secili.saatler}</ThemedText>
            <ThemedText style={[styles.detayNot, { color: t.textSecondary }]}>{c('Örnek veri · gerçek bir kuruluş değildir')}</ThemedText>
          </Panel>
        </Belir>
      )}

      {/* Liste */}
      {gorunen.map((k, i) => (
        <Belir key={k.id} sira={i + 3}>
          <Pressable
            onPress={() => listedenSec(k.id)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.satir,
              {
                backgroundColor: k.id === seciliId ? t.primarySoft : t.backgroundElement,
                borderColor: k.id === seciliId ? t.primary : t.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <View style={[styles.satirIkon, { backgroundColor: TURLER[k.tur].renk }]}>
              <ThemedText sabitBoyut style={styles.satirIkonMetin}>
                {TURLER[k.tur].ikon}
              </ThemedText>
            </View>
            <View style={styles.flex}>
              <ThemedText style={styles.satirAd}>{k.ad}</ThemedText>
              <ThemedText style={[styles.satirAlt, { color: t.textSecondary }]}>
                {c(TURLER[k.tur].ad)} · {k.saatler}
              </ThemedText>
            </View>
            <ThemedText style={[styles.ok, { color: t.primaryText }]}>📍</ThemedText>
          </Pressable>
        </Belir>
      ))}

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  panel: { padding: 20, gap: 10 },
  baslik: { fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.4 },
  aciklama: { fontSize: 14, lineHeight: 20 },
  ornekKutu: { borderWidth: 1, borderRadius: 12, padding: 10 },
  ornekMetin: { fontSize: 12.5, lineHeight: 18, fontWeight: '700' },
  filtreler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filtre: { borderWidth: 1, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 },
  filtreMetin: { fontSize: 13, fontWeight: '700' },
  detay: { gap: 6, borderLeftWidth: 5 },
  detayUst: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  detayIkon: { fontSize: 30, lineHeight: 36 },
  detayTur: { fontSize: 11.5, fontWeight: '900', letterSpacing: 0.8 },
  detayAd: { fontSize: 18, lineHeight: 24, fontWeight: '800' },
  kapat: { fontSize: 18, padding: 6 },
  detaySatir: { fontSize: 15, lineHeight: 22 },
  detayNot: { fontSize: 12, fontStyle: 'italic' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 16, padding: 12 },
  satirIkon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  satirIkonMetin: { fontSize: 18, lineHeight: 24 },
  satirAd: { fontSize: 15.5, fontWeight: '700' },
  satirAlt: { fontSize: 12.5, lineHeight: 18 },
  ok: { fontSize: 18 },
});
