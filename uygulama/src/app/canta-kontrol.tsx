// src/app/canta-kontrol.tsx
// PROTOTİP: İlk yardım çantası kontrolü. Kullanıcı çantasının fotoğrafını çeker, onaylayınca /api/canta'ya
// gönderilir; AI yalnızca listedeki malzemelerden hangilerinin göründüğünü söyler. Eksikler ve öneriler
// src/data/cantaListesi.ts'den gelir. AI yanılabilir: kullanıcı her malzemeye dokunarak sonucu düzeltebilir.
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';
import { Belir, BolumBasligi, Ekran, Etiket, GradientDugme, Panel } from '@/components/arayuz';
import KameraCek from '@/components/KameraCek';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { cantaListesi, type Malzeme } from '@/data/cantaListesi';
import { useTheme } from '@/hooks/use-theme';

type Sonuc = { uygun: boolean; bulunan: string[] };

function MalzemeSatiri({ m, var: varMi, degistir }: { m: Malzeme; var: boolean; degistir: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={degistir}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: varMi }}
      accessibilityHint="Dokunarak var ya da eksik olarak düzeltebilirsiniz"
      style={({ pressed }) => [
        styles.satir,
        {
          backgroundColor: varMi ? t.successSoft : t.backgroundElement,
          borderColor: varMi ? t.success : m.onem === 'temel' ? t.primaryBorder : t.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}>
      <ThemedText style={styles.satirIkon}>{varMi ? '✅' : m.onem === 'temel' ? '❌' : '➖'}</ThemedText>
      <View style={styles.flex}>
        <ThemedText style={styles.satirAd}>{m.ad}</ThemedText>
        {!varMi && <ThemedText style={[styles.satirNeden, { color: t.textSecondary }]}>{m.neden}</ThemedText>}
      </View>
    </Pressable>
  );
}

export default function CantaKontrol() {
  const t = useTheme();
  const [foto, setFoto] = useState<string | null>(null);
  const [bekliyor, setBekliyor] = useState(false);
  const [hata, setHata] = useState('');
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  const [varlar, setVarlar] = useState<Set<string>>(new Set());

  function fotoCekildi(dataUrl: string) {
    setFoto(dataUrl);
    setSonuc(null);
    setHata('');
  }

  function sifirla() {
    setFoto(null);
    setSonuc(null);
    setHata('');
  }

  async function analizEt() {
    if (!foto || bekliyor) return;
    setBekliyor(true);
    setHata('');
    const controller = new AbortController();
    const zamanAsimi = setTimeout(() => controller.abort(), 60000);
    try {
      const res = await fetch('/api/canta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resim: foto.split(',')[1] ?? '', tur: 'image/jpeg' }),
        signal: controller.signal,
      });
      const veri = await res.json();
      if (!res.ok || !Array.isArray(veri.bulunan)) {
        setHata(veri.hata ?? 'AI şu an yanıt veremiyor');
      } else {
        setSonuc({ uygun: veri.uygun !== false, bulunan: veri.bulunan });
        setVarlar(new Set(veri.bulunan as string[]));
      }
    } catch {
      setHata('AI şu an yanıt veremiyor');
    } finally {
      clearTimeout(zamanAsimi);
      setBekliyor(false);
    }
  }

  function degistir(id: string) {
    setVarlar((eski) => {
      const yeni = new Set(eski);
      if (yeni.has(id)) yeni.delete(id);
      else yeni.add(id);
      return yeni;
    });
  }

  const temeller = cantaListesi.filter((m) => m.onem === 'temel');
  const onerilenler = cantaListesi.filter((m) => m.onem === 'onerilen');
  const eksikTemel = temeller.filter((m) => !varlar.has(m.id));
  const eksikOnerilen = onerilenler.filter((m) => !varlar.has(m.id));

  return (
    <Ekran>
      <Belir>
        <Panel style={styles.panel}>
          <Etiket>Çanta Kontrolü · Prototip</Etiket>
          <ThemedText style={styles.baslik}>İlk yardım çantanız tam mı?</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            Çantanızı açın, malzemeleri yan yana dizin ve fotoğrafını çekin. Asistan eksik malzemeleri gösterir.
          </ThemedText>

          {foto ? (
            <View style={styles.onizlemeKap}>
              <Image source={{ uri: foto }} style={styles.onizleme} resizeMode="cover" />
              {!sonuc && (
                <>
                  <GradientDugme onPress={analizEt} disabled={bekliyor}>
                    {bekliyor && <ActivityIndicator color={t.onPrimary} />}
                    <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>
                      {bekliyor ? 'İnceleniyor…' : '🔍  Analiz et'}
                    </ThemedText>
                  </GradientDugme>
                  <ThemedText style={[styles.gizlilik, { color: t.textSecondary }]}>
                    🔒 &quot;Analiz et&quot;e bastığınızda fotoğraf incelenmek üzere Google Gemini&apos;ye gönderilir ve saklanmaz.
                    Fotoğrafta yüz, kimlik ya da kişisel bilgi olmamasına dikkat edin.
                  </ThemedText>
                </>
              )}
              <Pressable onPress={sifirla} style={styles.tekrar} accessibilityRole="button">
                <ThemedText style={[styles.tekrarMetin, { color: t.primaryText }]}>↺  Yeni fotoğraf çek</ThemedText>
              </Pressable>
            </View>
          ) : (
            <KameraCek onCek={fotoCekildi} />
          )}

          {hata !== '' && <ThemedText style={[styles.hata, { color: t.danger }]}>{hata}</ThemedText>}
        </Panel>
      </Belir>

      {sonuc && !sonuc.uygun && (
        <Belir>
          <Panel style={[styles.uyariKutu, { borderLeftColor: t.warning }]}>
            <ThemedText style={[styles.uyariMetin, { color: t.warning }]}>
              ⚠️ Fotoğrafta ilk yardım malzemesi göremedim. Malzemeleri iyi ışıkta, yan yana dizip tekrar deneyin.
            </ThemedText>
          </Panel>
        </Belir>
      )}

      {sonuc && (
        <>
          <Belir sira={1}>
            <Panel style={[styles.ozet, { borderTopColor: eksikTemel.length === 0 ? t.success : t.primary }]}>
              <ThemedText style={styles.ozetSayi}>
                {temeller.length - eksikTemel.length}/{temeller.length}
              </ThemedText>
              <ThemedText style={styles.ozetBaslik}>
                {eksikTemel.length === 0 ? 'Temel malzemeler tamam 👏' : `${eksikTemel.length} temel malzeme eksik`}
              </ThemedText>
              <ThemedText style={[styles.ozetAlt, { color: t.textSecondary }]}>
                {eksikTemel.length === 0
                  ? 'Son kullanma tarihlerini ve ambalajların açılmamış olduğunu da kontrol edin.'
                  : 'Eksikleri eczane ya da marketlerden tamamlayabilirsiniz. Aşağıda her birinin ne işe yaradığı yazıyor.'}
              </ThemedText>
            </Panel>
          </Belir>

          <ThemedText style={[styles.duzelt, { color: t.textSecondary }]}>
            Asistan yanılabilir: bir malzemeye dokunarak &quot;var&quot; ya da &quot;eksik&quot; olarak düzeltin.
          </ThemedText>

          <Belir sira={2}>
            <BolumBasligi>{`Temel malzemeler (${eksikTemel.length} eksik)`}</BolumBasligi>
          </Belir>
          {temeller.map((m) => (
            <MalzemeSatiri key={m.id} m={m} var={varlar.has(m.id)} degistir={() => degistir(m.id)} />
          ))}

          <BolumBasligi>{`Olması iyi olur (${eksikOnerilen.length} eksik)`}</BolumBasligi>
          {onerilenler.map((m) => (
            <MalzemeSatiri key={m.id} m={m} var={varlar.has(m.id)} degistir={() => degistir(m.id)} />
          ))}
        </>
      )}

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  panel: { padding: 22, gap: 14 },
  baslik: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 },
  aciklama: { fontSize: 14.5, lineHeight: 21 },
  onizlemeKap: { gap: 12 },
  onizleme: { width: '100%', aspectRatio: 3 / 4, borderRadius: 20, backgroundColor: '#000' },
  dugmeMetin: { fontSize: 16, fontWeight: '800' },
  gizlilik: { fontSize: 12.5, lineHeight: 18 },
  tekrar: { alignSelf: 'center', paddingVertical: 6, paddingHorizontal: 12 },
  tekrarMetin: { fontSize: 14.5, fontWeight: '700' },
  hata: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  uyariKutu: { borderLeftWidth: 4 },
  uyariMetin: { fontSize: 14.5, lineHeight: 21, fontWeight: '600' },
  ozet: { alignItems: 'center', gap: 4, borderTopWidth: 4 },
  ozetSayi: { fontSize: 40, lineHeight: 46, fontWeight: '900' },
  ozetBaslik: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  ozetAlt: { fontSize: 13.5, lineHeight: 19, textAlign: 'center' },
  duzelt: { fontSize: 13, lineHeight: 18, textAlign: 'center', fontStyle: 'italic' },
  satir: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderWidth: 1, borderRadius: 14, padding: 12 },
  satirIkon: { fontSize: 18, lineHeight: 24 },
  satirAd: { fontSize: 15.5, fontWeight: '700' },
  satirNeden: { fontSize: 13, lineHeight: 18, marginTop: 2 },
});
