// src/app/duyurular.tsx
// Kampüs sağlık birimi duyuruları. Veri: src/data/veri.json → "duyurular".
// Kılavuz (Ek C): duyurular tarihe göre yeniden eskiye sıralanır; yeni duyuru veri.json'a PR ile eklenir.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Belir, Ekran, Etiket, Panel } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import veri from '@/data/veri.json';
import { useTheme } from '@/hooks/use-theme';
import { useCeviri } from '@/lib/ayarlar';

type Duyuru = { id: string; baslik: string; tarih: string; metin: string };

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

/** "2026-12-01" → { gun: "1", ay: "Aralık", yil: "2026" }; okunamazsa metni olduğu gibi döndürür. */
function tarihParcala(tarih: string) {
  const m = tarih.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return { gun: '', ay: tarih, yil: '' };
  return { gun: String(Number(m[3])), ay: AYLAR[Number(m[2]) - 1] ?? '', yil: m[1] };
}

// ISO tarihleri (YYYY-AA-GG) metin olarak karşılaştırmak doğru sıralamayı verir.
const duyurular: Duyuru[] = [...((veri as { duyurular?: Duyuru[] }).duyurular ?? [])].sort((a, b) =>
  b.tarih.localeCompare(a.tarih),
);

function DuyuruKarti({ duyuru, enYeni }: { duyuru: Duyuru; enYeni: boolean }) {
  const t = useTheme();
  const [acik, setAcik] = useState(false);
  const { gun, ay, yil } = tarihParcala(duyuru.tarih);
  const c = useCeviri();

  return (
    <Pressable
      onPress={() => setAcik((a) => !a)}
      accessibilityRole="button"
      accessibilityState={{ expanded: acik }}
      style={({ pressed }) => [
        styles.kart,
        {
          backgroundColor: t.backgroundElement,
          borderColor: enYeni ? t.primaryBorder : t.border,
          boxShadow: t.panelShadow,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}>
      <View style={[styles.tarih, { backgroundColor: t.primarySoft }]}>
        <ThemedText style={[styles.tarihGun, { color: t.primary }]}>{gun}</ThemedText>
        <ThemedText style={[styles.tarihAy, { color: t.primaryText }]}>{c(ay)}</ThemedText>
        <ThemedText style={[styles.tarihYil, { color: t.textSecondary }]}>{yil}</ThemedText>
      </View>
      <View style={styles.govde}>
        {enYeni && (
          <View style={[styles.yeni, { backgroundColor: t.primary }]}>
            <ThemedText style={[styles.yeniMetin, { color: t.onPrimary }]}>{c('EN YENİ')}</ThemedText>
          </View>
        )}
        <ThemedText style={styles.baslik}>{duyuru.baslik}</ThemedText>
        <ThemedText style={[styles.metin, { color: t.textSecondary }]} numberOfLines={acik ? undefined : 3}>
          {duyuru.metin}
        </ThemedText>
        <ThemedText style={[styles.devam, { color: t.primaryText }]}>{acik ? c('Daha az göster') : c('Devamını oku')}</ThemedText>
      </View>
    </Pressable>
  );
}

export default function Duyurular() {
  const t = useTheme();
  const c = useCeviri();
  return (
    <Ekran>
      <Belir>
        <Panel style={styles.ust}>
          <Etiket>{c('Kampüs Sağlık Birimi')}</Etiket>
          <ThemedText style={styles.ustBaslik}>{c('Duyurular')}</ThemedText>
          <ThemedText style={[styles.ustAciklama, { color: t.textSecondary }]}>
            {c('Sağlık biriminden en güncel duyurular en üstte. Ayrıntı için duyuruya dokunun.')}
          </ThemedText>
        </Panel>
      </Belir>

      {duyurular.length === 0 ? (
        <Belir sira={1}>
          <View style={[styles.bos, { borderColor: t.primaryBorder, backgroundColor: t.primarySoft }]}>
            <ThemedText style={styles.bosIkon}>📭</ThemedText>
            <ThemedText style={styles.bosBaslik}>{c('Henüz duyuru yok')}</ThemedText>
            <ThemedText style={[styles.bosMetin, { color: t.textSecondary }]}>
              {c('Sağlık birimi yeni bir duyuru yayınladığında burada görünecek.')}
            </ThemedText>
          </View>
        </Belir>
      ) : (
        duyurular.map((d, i) => (
          <Belir key={d.id} sira={i + 1}>
            <DuyuruKarti duyuru={d} enYeni={i === 0} />
          </Belir>
        ))
      )}

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  ust: { padding: 22, gap: 10 },
  ustBaslik: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 },
  ustAciklama: { fontSize: 14.5, lineHeight: 21 },
  kart: { flexDirection: 'row', gap: 14, borderWidth: 1, borderRadius: 20, padding: 14 },
  tarih: { width: 62, borderRadius: 14, paddingVertical: 10, alignItems: 'center', alignSelf: 'flex-start' },
  tarihGun: { fontSize: 24, lineHeight: 28, fontWeight: '900' },
  tarihAy: { fontSize: 12, fontWeight: '700' },
  tarihYil: { fontSize: 11 },
  govde: { flex: 1, gap: 6 },
  yeni: { alignSelf: 'flex-start', borderRadius: 999, paddingVertical: 2, paddingHorizontal: 9 },
  yeniMetin: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  baslik: { fontSize: 16.5, lineHeight: 22, fontWeight: '700' },
  metin: { fontSize: 14.5, lineHeight: 21 },
  devam: { fontSize: 13, fontWeight: '700' },
  bos: { borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 20, padding: 28, alignItems: 'center', gap: 6 },
  bosIkon: { fontSize: 36, lineHeight: 44 },
  bosBaslik: { fontSize: 17, fontWeight: '700' },
  bosMetin: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
