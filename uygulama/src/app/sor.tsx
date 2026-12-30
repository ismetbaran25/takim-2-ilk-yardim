// src/app/sor.tsx
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import AcilUyari from '@/components/AcilUyari';
import { Belir, Ekran, Etiket, GradientDugme, Panel } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import MikrofonDugmesi from '@/components/MikrofonDugmesi';
import Uyari from '@/components/Uyari';
import type { CiddiVaka } from '@/data/ciddiVakalar';
import { useTheme } from '@/hooks/use-theme';
import { SES_HIZLARI, useAyarlar, useCeviri, useYaziOlcegi, type SesHizi } from '@/lib/ayarlar';
import { acilVakaBul } from '@/lib/acil';
import { useDikte } from '@/lib/dikte';
import { cumlelereBol, konus, okumaDestegi, sustur } from '@/lib/sesliOkuma';

// Örnek sorulara dokununca kutuya yazılır; gönderme yine kullanıcının elindedir.
// Örnekler c() ile seçili dile çevrilir.
const ORNEK_SORULAR = [
  'Burun kanamasında ne yapılır?',
  'Sağlık birimi kaçta açık?',
  'Arı soktu, ne yapmalıyım?',
];

export default function Sor() {
  const t = useTheme();
  const c = useCeviri();
  const { dil, sesli, sesHizi, sesHiziSec } = useAyarlar();
  const olcek = useYaziOlcegi();
  // Yanıtı sesli okuma (web, her dilde). Sesli rehber açıksa yanıt gelince kendiliğinden okunur.
  // Asistan çoğu zaman Türkçe yanıt verdiği için: yanıtta Türkçeye özgü harf (ğ, ı, ş, İ) varsa Türkçe sesle okunur,
  // yoksa seçili dilin sesiyle. Böylece Türkçe yanıt yabancı bir sesle bozuk okunmaz.
  const [okumaVar, setOkumaVar] = useState(false);
  const [okunuyor, setOkunuyor] = useState(false);
  const sesliOkuGoster = okumaVar;
  useEffect(() => {
    const id = requestAnimationFrame(() => setOkumaVar(okumaDestegi()));
    return () => {
      cancelAnimationFrame(id);
      sustur(); // ekrandan çıkınca okuma da durur
    };
  }, []);
  // Her okumaya bir numara verilir: yarıda kesilen eski okumanın "bitti" haberi yenisini kapatmasın diye.
  const okumaNo = useRef(0);
  function yanitiOku(metin: string) {
    const no = ++okumaNo.current;
    setOkunuyor(true);
    const yanitDili = /[ğışĞİŞ]/.test(metin) ? 'tr' : dil;
    const giris = yanitDili === 'tr' ? 'Asistanın yanıtı.' : c('Asistanın yanıtı.');
    konus(
      [giris, ...cumlelereBol(metin)],
      () => {
        if (okumaNo.current === no) setOkunuyor(false);
      },
      yanitDili,
    );
  }
  function okumayiDurdur() {
    okumaNo.current++;
    sustur();
    setOkunuyor(false);
  }
  // Hız, yanıtın yanından da değiştirilebilir (Ayarlar'daki ses hızıyla aynı ayar).
  // Okuma sürerken hız değişirse yanıt yeni hızla baştan okunur.
  function hizSec(h: SesHizi) {
    sesHiziSec(h);
    if (okunuyor) yanitiOku(cevap);
  }
  const [soru, setSoru] = useState('');
  const [cevap, setCevap] = useState('');
  const [bekliyor, setBekliyor] = useState(false);
  const [odak, setOdak] = useState(false);
  // Soru çok ciddi bir vakayı anlatıyorsa, AI yanıtı beklenmeden 112 uyarısı gösterilir.
  const [acilVaka, setAcilVaka] = useState<CiddiVaka | null>(null);
  const gonderilebilir = soru.trim() !== '' && !bekliyor;

  // Sesle yazma: söylenenler, mikrofona basıldığı andaki metnin sonuna eklenir.
  const [dikteOncesi, setDikteOncesi] = useState('');
  const dikte = useDikte((soylenen) => setSoru([dikteOncesi, soylenen].filter(Boolean).join(' ')));
  function dikteBaslat() {
    setDikteOncesi(soru.trim());
    dikte.baslat();
  }

  async function gonder() {
    if (!gonderilebilir) return;
    if (dikte.dinliyor) dikte.durdur();
    // Algılama yalnızca kullanıcının yazdığına bakar; AI yanıtı uyarıyı açıp kapatamaz.
    setAcilVaka(acilVakaBul(soru));
    setBekliyor(true);
    setCevap('');
    if (okunuyor) okumayiDurdur();

    const controller = new AbortController();
    const zamanAsimi = setTimeout(() => controller.abort(), 60000); // 60 saniye

    try {
      const res = await fetch('/api/sor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soru }),
        signal: controller.signal,
      });
      const veri = await res.json();
      const yanit: string = veri.cevap ?? veri.hata;
      setCevap(yanit);
      if (sesli && sesliOkuGoster && yanit) yanitiOku(yanit);
    } catch {
      setCevap(c('AI şu an yanıt veremiyor'));
    } finally {
      clearTimeout(zamanAsimi);
      setBekliyor(false);
    }
  }

  return (
    <Ekran>
      <Belir>
        <Panel style={styles.panel}>
          <Etiket>{c('Yapay zekâ asistanı')}</Etiket>
          <ThemedText style={styles.baslik}>{c('Ne öğrenmek istersiniz?')}</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            {c('Asistan yalnızca uygulamadaki ilk yardım kartlarına ve sağlık birimi bilgisine dayanarak yanıt verir.')}
            {dil !== 'tr' ? ' ' + c('Asistanın yanıtları şimdilik Türkçe olabilir.') : ''}
          </ThemedText>

          <View>
            <TextInput
              value={soru}
              onChangeText={setSoru}
              onFocus={() => setOdak(true)}
              onBlur={() => setOdak(false)}
              placeholder={dikte.destek ? c('Sorunuzu yazın ya da 🎤 ile söyleyin…') : c('Sorunuzu yazın…')}
              placeholderTextColor={t.textSecondary}
              multiline
              maxLength={2000}
              // Telefonda: klavyedeki tuş "Gönder" olur ve soruyu gönderir.
              returnKeyType="send"
              submitBehavior="submit"
              onSubmitEditing={gonder}
              // Web'de: Enter gönderir, Shift+Enter yeni satır ekler. Türkçe karakter yazımı (IME) sırasında göndermez.
              onKeyPress={(e) => {
                if (Platform.OS !== 'web') return;
                const olay = e as unknown as KeyboardEvent & { nativeEvent: { isComposing?: boolean } };
                if (olay.key === 'Enter' && !olay.shiftKey && !olay.nativeEvent.isComposing) {
                  olay.preventDefault();
                  gonder();
                }
              }}
              style={[
                styles.girdi,
                { fontSize: 16 * olcek },
                dikte.destek && styles.girdiMikrofonlu,
                {
                  backgroundColor: t.background,
                  borderColor: odak || dikte.dinliyor ? t.primary : t.border,
                  color: t.text,
                  boxShadow: odak ? `0px 0px 0px 3px ${t.primarySoft}` : undefined,
                },
              ]}
            />
            {dikte.destek && (
              <View style={styles.mikrofon}>
                <MikrofonDugmesi dinliyor={dikte.dinliyor} onBaslat={dikteBaslat} onDurdur={dikte.durdur} />
              </View>
            )}
          </View>
          {dikte.dinliyor && (
            <ThemedText style={[styles.dikteDurum, { color: t.primaryText }]}>
              {c('● Dinleniyor… Konuşun; bitince susun ya da ■ düğmesine basın.')}
            </ThemedText>
          )}
          {dikte.hata !== '' && !dikte.dinliyor && (
            <ThemedText style={[styles.dikteDurum, { color: t.danger }]}>{dikte.hata}</ThemedText>
          )}

          <View style={styles.ornekler}>
            {ORNEK_SORULAR.map((o) => (
              <Pressable
                key={o}
                onPress={() => setSoru(c(o))}
                style={({ pressed }) => [
                  styles.ornek,
                  { backgroundColor: t.primarySoft, borderColor: t.primaryBorder, opacity: pressed ? 0.75 : 1 },
                ]}>
                <ThemedText style={[styles.ornekMetin, { color: t.primaryText }]}>{c(o)}</ThemedText>
              </Pressable>
            ))}
          </View>

          <GradientDugme onPress={gonder} disabled={!gonderilebilir}>
            {bekliyor && <ActivityIndicator color={t.onPrimary} />}
            <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>
              {bekliyor ? c('Yanıt bekleniyor…') : c('Gönder')}
            </ThemedText>
          </GradientDugme>
          {Platform.OS === 'web' && (
            <ThemedText style={[styles.ipucu, { color: t.textSecondary }]}>
              {c('Enter ile gönderin · Shift + Enter ile yeni satır')}
            </ThemedText>
          )}
        </Panel>
      </Belir>

      {acilVaka && (
        <Belir>
          <AcilUyari vaka={acilVaka} />
        </Belir>
      )}

      {cevap !== '' && (
        <Belir>
          <Panel style={[styles.cevap, { borderLeftColor: t.primary }]}>
            <View style={styles.cevapUst}>
              <ThemedText style={[styles.cevapEtiket, { color: t.primaryText }]}>{c('💬  Asistanın yanıtı')}</ThemedText>
              {sesliOkuGoster && (
                <Pressable
                  onPress={() => (okunuyor ? okumayiDurdur() : yanitiOku(cevap))}
                  accessibilityRole="button"
                  accessibilityLabel={okunuyor ? c('Okumayı durdur') : c('Yanıtı sesli oku')}
                  style={({ pressed }) => [
                    styles.sesliDugme,
                    { backgroundColor: okunuyor ? t.primary : t.primarySoft, borderColor: t.primaryBorder, opacity: pressed ? 0.8 : 1 },
                  ]}>
                  <ThemedText style={[styles.sesliMetin, { color: okunuyor ? t.onPrimary : t.primaryText }]}>
                    {okunuyor ? c('⏹  Durdur') : c('🔊  Sesli oku')}
                  </ThemedText>
                </Pressable>
              )}
            </View>
            {sesliOkuGoster && (
              <View style={styles.hizlar} accessibilityRole="radiogroup" accessibilityLabel={c('Okuma hızı')}>
                <ThemedText style={[styles.hizEtiket, { color: t.textSecondary }]}>{c('Hız:')}</ThemedText>
                {SES_HIZLARI.map((h) => {
                  const secili = sesHizi === h.id;
                  return (
                    <Pressable
                      key={h.id}
                      onPress={() => hizSec(h.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: secili }}
                      accessibilityLabel={c('Okuma hızı: {ad}', { ad: c(h.ad) })}
                      style={({ pressed }) => [
                        styles.hiz,
                        {
                          backgroundColor: secili ? t.primary : t.backgroundElement,
                          borderColor: secili ? t.primary : t.border,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}>
                      <ThemedText style={[styles.hizMetin, { color: secili ? t.onPrimary : t.text }]}>{h.hiz}×</ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            )}
            <ThemedText style={styles.cevapMetin}>{cevap}</ThemedText>
          </Panel>
        </Belir>
      )}

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  panel: { padding: 22, gap: 14 },
  baslik: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 },
  aciklama: { fontSize: 14.5, lineHeight: 21 },
  girdi: { borderWidth: 1, borderRadius: 14, padding: 14, fontSize: 16, minHeight: 104, textAlignVertical: 'top' },
  girdiMikrofonlu: { paddingRight: 64 },
  mikrofon: { position: 'absolute', right: 10, bottom: 10 },
  dikteDurum: { fontSize: 13, fontWeight: '600', marginTop: -4 },
  ornekler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ornek: { maxWidth: '100%', borderRadius: 999, borderWidth: 1, paddingVertical: 6, paddingHorizontal: 12 },
  ornekMetin: { fontSize: 13, fontWeight: '600' },
  dugmeMetin: { fontSize: 16, fontWeight: '700' },
  ipucu: { fontSize: 12.5, textAlign: 'center', marginTop: -4 },
  cevap: { gap: 8, borderLeftWidth: 4 },
  cevapUst: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  cevapEtiket: { fontSize: 14, fontWeight: '700' },
  sesliDugme: { borderRadius: 999, borderWidth: 1, paddingVertical: 6, paddingHorizontal: 12 },
  sesliMetin: { fontSize: 13.5, fontWeight: '700' },
  hizlar: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  hizEtiket: { fontSize: 13, fontWeight: '600' },
  hiz: { borderRadius: 999, borderWidth: 1, paddingVertical: 4, paddingHorizontal: 10 },
  hizMetin: { fontSize: 12.5, fontWeight: '800' },
  cevapMetin: { fontSize: 16, lineHeight: 25 },
});
