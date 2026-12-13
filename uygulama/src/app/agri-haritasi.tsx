// src/app/agri-haritasi.tsx
// PROTOTİP: Ağrı Haritası. Kullanıcı insan figürü üzerinde ağrıyan bölgeyi seçer, ağrı türünü seçer,
// altta o bölge için genel ilk yardım önerisi kartı çıkar. Tanı koymaz, ilaç önermez.
// Göğüs ağrısı gibi hayati olabilecek durumlarda öneri yerine doğrudan 112 uyarısı gösterilir.
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import AcilUyari from '@/components/AcilUyari';
import { Belir, BolumBasligi, Ekran, Etiket, Panel, PanelDugme } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import {
  BOLGE_AGRILARI,
  BOLGELER,
  FIGUR_GENISLIK,
  FIGUR_YUKSEKLIK,
  SIRT,
  type AgriTuru,
  type Bolge,
} from '@/data/agriHaritasi';
import { ciddiVakalar } from '@/data/ciddiVakalar';
import { kartiCevir, kartlar } from '@/data/kartlar';
import { useTheme } from '@/hooks/use-theme';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';

function VucutFiguru({ secili, sec }: { secili: Bolge | null; sec: (b: Bolge) => void }) {
  const t = useTheme();
  const c = useCeviri();
  const [uzerinde, setUzerinde] = useState<string | null>(null);

  return (
    <View style={styles.figurSarici}>
      <ThemedText style={[styles.yon, { color: t.textSecondary }]}>{c('Sağ')}</ThemedText>
      <View style={{ width: FIGUR_GENISLIK, height: FIGUR_YUKSEKLIK }}>
        {BOLGELER.map((b) => {
          const seciliMi = secili?.id === b.id;
          const ayniTur = !seciliMi && secili !== null && secili.tur === b.tur;
          const isik = uzerinde === b.id;
          return (
            <Pressable
              key={b.id}
              onPress={() => sec(b)}
              onHoverIn={() => setUzerinde(b.id)}
              onHoverOut={() => setUzerinde(null)}
              accessibilityRole="button"
              accessibilityLabel={c(b.ad)}
              accessibilityState={{ selected: seciliMi }}
              style={[
                styles.bolge,
                {
                  left: b.x,
                  top: b.y,
                  width: b.w,
                  height: b.h,
                  borderRadius: b.r,
                  backgroundColor: seciliMi ? t.primary : isik ? 'rgba(220,38,38,0.22)' : ayniTur ? 'rgba(220,38,38,0.12)' : t.backgroundSelected,
                  borderColor: seciliMi || isik ? t.primary : t.primaryBorder,
                  boxShadow: seciliMi ? '0px 0px 0px 4px rgba(220,38,38,0.22)' : undefined,
                  zIndex: seciliMi ? 2 : 1,
                },
              ]}
            />
          );
        })}
      </View>
      <ThemedText style={[styles.yon, { color: t.textSecondary }]}>{c('Sol')}</ThemedText>
    </View>
  );
}

function OneriKarti({ bolge, agri }: { bolge: Bolge; agri: AgriTuru }) {
  const t = useTheme();
  const c = useCeviri();
  const { dil } = useAyarlar();
  const { oneri } = agri;

  const acilVaka = oneri.acilVakaId ? ciddiVakalar.find((v) => v.id === oneri.acilVakaId) : undefined;
  if (acilVaka) return <AcilUyari vaka={acilVaka} />;

  const asilKart = oneri.kartId ? kartlar.find((k) => String(k.id) === oneri.kartId) : undefined;
  const ilgiliKart = asilKart ? kartiCevir(asilKart, dil) : undefined;
  const acilIfade = /112/.test(oneri.neZaman);

  return (
    <Panel style={[styles.oneri, { borderTopColor: t.primary }]}>
      <View style={styles.oneriUst}>
        <View style={[styles.oneriIkon, { backgroundColor: t.primarySoft }]}>
          <ThemedText style={styles.oneriIkonMetin}>🩹</ThemedText>
        </View>
        <View style={styles.flex}>
          <ThemedText style={[styles.oneriEtiket, { color: t.primaryText }]}>{c(bolge.ad).toLocaleUpperCase(dil)}</ThemedText>
          <ThemedText style={styles.oneriBaslik}>{c('{a}: ne yapabilirsiniz?', { a: c(agri.ad) })}</ThemedText>
        </View>
      </View>

      {dil !== 'tr' && (
        <ThemedText style={[styles.not, { color: t.textSecondary }]}>{c('Bu bölümün içeriği şimdilik yalnızca Türkçe.')}</ThemedText>
      )}
      <View style={[styles.kutu, { backgroundColor: t.successSoft, borderColor: t.success }]}>
        <ThemedText style={[styles.kutuBaslik, { color: t.success }]}>{c('✅  Ne yapılır')}</ThemedText>
        {oneri.yapilir.map((a, i) => (
          <View key={i} style={styles.adim}>
            <View style={[styles.adimNo, { borderColor: t.success }]}>
              <ThemedText style={[styles.adimNoMetin, { color: t.success }]}>{i + 1}</ThemedText>
            </View>
            <ThemedText style={[styles.adimMetin, styles.flex]}>{a}</ThemedText>
          </View>
        ))}
      </View>

      <View style={[styles.kutu, { backgroundColor: t.warningSoft, borderColor: t.warning }]}>
        <ThemedText style={[styles.kutuBaslik, { color: t.warning }]}>{c('⛔  Ne yapılmaz')}</ThemedText>
        {oneri.yapilmaz.map((a, i) => (
          <ThemedText key={i} style={styles.adimMetin}>
            •  {a}
          </ThemedText>
        ))}
      </View>

      <View style={[styles.kutu, { backgroundColor: t.dangerSoft, borderColor: t.danger }]}>
        <ThemedText style={[styles.kutuBaslik, { color: t.danger }]}>
          {acilIfade ? c('🚑  Ne zaman sağlık birimi / 112') : c('🏥  Ne zaman sağlık birimi')}
        </ThemedText>
        <ThemedText style={styles.adimMetin}>{oneri.neZaman}</ThemedText>
      </View>

      {ilgiliKart && (
        <Link href={{ pathname: '/cards/[id]', params: { id: String(ilgiliKart.id) } }} asChild>
          <PanelDugme style={styles.kartLink}>
            <ThemedText style={styles.flex}>
              {c('📇  İlgili ilk yardım kartı: ')}<ThemedText style={styles.kalin}>{ilgiliKart.durum}</ThemedText>
            </ThemedText>
            <ThemedText style={[styles.ok, { color: t.primaryText }]}>›</ThemedText>
          </PanelDugme>
        </Link>
      )}

      <ThemedText style={[styles.not, { color: t.textSecondary }]}>
        {c('Bu öneriler genel ilk yardım bilgisidir; tanı ya da tedavi yerine geçmez. Ağrı geçmezse sağlık birimine başvurun.')}
      </ThemedText>
    </Panel>
  );
}

export default function AgriHaritasi() {
  const t = useTheme();
  const c = useCeviri();
  const [bolge, setBolge] = useState<Bolge | null>(null);
  const [agri, setAgri] = useState<AgriTuru | null>(null);

  function bolgeSec(b: Bolge) {
    setBolge(b);
    // Bölgede tek seçenek varsa (ör. göğüs) doğrudan o seçilir.
    const secenekler = BOLGE_AGRILARI[b.tur];
    setAgri(secenekler.length === 1 ? secenekler[0] : null);
  }

  const secenekler = bolge ? BOLGE_AGRILARI[bolge.tur] : [];

  return (
    <Ekran>
      <Belir>
        <Panel style={styles.panel}>
          <Etiket>{c('Ağrı Haritası · Prototip')}</Etiket>
          <ThemedText style={styles.baslik}>{c('Neresi ağrıyor?')}</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            {c('Figürde ağrıyan bölgeye dokunun, ardından ağrının türünü seçin. Altta o bölge için öneri kartı çıkar.')}
          </ThemedText>

          <VucutFiguru secili={bolge} sec={bolgeSec} />

          <Pressable
            onPress={() => bolgeSec(SIRT)}
            accessibilityRole="button"
            accessibilityState={{ selected: bolge?.id === SIRT.id }}
            style={({ pressed }) => [
              styles.sirtDugme,
              bolge?.id === SIRT.id
                ? { backgroundColor: t.primary, borderColor: t.primary }
                : { backgroundColor: t.primarySoft, borderColor: t.primaryBorder },
              { opacity: pressed ? 0.8 : 1 },
            ]}>
            <ThemedText style={[styles.sirtMetin, { color: bolge?.id === SIRT.id ? t.onPrimary : t.primaryText }]}>
              {c('↩︎  Sırt ve bel')}
            </ThemedText>
          </Pressable>
        </Panel>
      </Belir>

      {bolge && (
        <Belir key={bolge.id}>
          <BolumBasligi>{c('{b}: ağrı türü', { b: c(bolge.ad) })}</BolumBasligi>
          <View style={styles.secenekler}>
            {secenekler.map((a) => {
              const secili = agri?.id === a.id && agri.ad === a.ad;
              return (
                <Pressable
                  key={a.id + a.ad}
                  onPress={() => setAgri(a)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: secili }}
                  style={({ pressed }) => [
                    styles.secenek,
                    {
                      backgroundColor: secili ? t.primary : t.backgroundElement,
                      borderColor: secili ? t.primary : t.border,
                      boxShadow: t.panelShadow,
                      transform: [{ scale: pressed ? 0.97 : 1 }],
                    },
                  ]}>
                  <ThemedText style={[styles.secenekAd, { color: secili ? t.onPrimary : t.text }]}>{c(a.ad)}</ThemedText>
                  <ThemedText style={[styles.secenekAciklama, { color: secili ? t.onPrimary : t.textSecondary }]}>
                    {c(a.aciklama)}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </Belir>
      )}

      {bolge && agri && (
        <Belir key={bolge.id + agri.id + agri.ad}>
          <OneriKarti bolge={bolge} agri={agri} />
        </Belir>
      )}

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  kalin: { fontWeight: '800' },
  panel: { padding: 22, gap: 14 },
  baslik: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 },
  aciklama: { fontSize: 14.5, lineHeight: 21 },
  figurSarici: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 6 },
  yon: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5, width: 26, textAlign: 'center' },
  bolge: { position: 'absolute', borderWidth: 1.5, cursor: 'pointer' },
  sirtDugme: { alignSelf: 'center', borderWidth: 1, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 18 },
  sirtMetin: { fontSize: 14, fontWeight: '700' },
  secenekler: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  secenek: { borderWidth: 1, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14, gap: 2, flexGrow: 1, flexBasis: 150 },
  secenekAd: { fontSize: 15.5, fontWeight: '800' },
  secenekAciklama: { fontSize: 12.5, lineHeight: 17 },
  oneri: { gap: 14, borderTopWidth: 4 },
  oneriUst: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  oneriIkon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  oneriIkonMetin: { fontSize: 24, lineHeight: 30 },
  oneriEtiket: { fontSize: 11.5, fontWeight: '900', letterSpacing: 1 },
  oneriBaslik: { fontSize: 19, lineHeight: 25, fontWeight: '800' },
  kutu: { borderWidth: 1, borderLeftWidth: 4, borderRadius: 16, padding: 14, gap: 9 },
  kutuBaslik: { fontSize: 14.5, fontWeight: '800' },
  adim: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  adimNo: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  adimNoMetin: { fontSize: 12, fontWeight: '800', lineHeight: 15 },
  adimMetin: { fontSize: 15, lineHeight: 22 },
  kartLink: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14 },
  ok: { fontSize: 24, lineHeight: 26, fontWeight: '600' },
  not: { fontSize: 12.5, lineHeight: 18, fontStyle: 'italic' },
});
