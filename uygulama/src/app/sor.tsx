// src/app/sor.tsx
import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { BolumBasligi, Belir, Ekran, Etiket, GradientDugme, Panel, PanelDugme } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { rastgeleVakalar, vakaninKarti, type Vaka } from '@/data/vakalar';
import { useTheme } from '@/hooks/use-theme';

const AI_HATA = 'AI şu an yanıt veremiyor';

export default function Sor() {
  const t = useTheme();
  const kaydirma = useRef<ScrollViewInstance>(null);
  const [soru, setSoru] = useState('');
  const [cevap, setCevap] = useState('');
  const [bekliyor, setBekliyor] = useState(false);
  const [odak, setOdak] = useState(false);
  // Yanıtın bağlı olduğu vaka (varsa) ve yanıtın AI yerine karttan gelip gelmediği
  const [aktifVaka, setAktifVaka] = useState<Vaka | null>(null);
  const [kartYaniti, setKartYaniti] = useState(false);
  const [vakalar, setVakalar] = useState<Vaka[]>([]);
  const gonderilebilir = soru.trim() !== '' && !bekliyor;

  // Vakalar sayfa açıldıktan sonra rastgele seçilir (web'de sunucu ve tarayıcı çıktısı aynı kalsın diye).
  useEffect(() => {
    const id = requestAnimationFrame(() => setVakalar(rastgeleVakalar(3)));
    return () => cancelAnimationFrame(id);
  }, []);

  // Yanıt gelince ekranı yanıta kaydır.
  useEffect(() => {
    if (cevap) setTimeout(() => kaydirma.current?.scrollToEnd({ animated: true }), 50);
  }, [cevap]);

  async function gonder(metin: string = soru, vaka: Vaka | null = aktifVaka) {
    const gidecek = metin.trim();
    if (!gidecek || bekliyor) return;
    setBekliyor(true);
    setCevap('');
    setKartYaniti(false);

    const controller = new AbortController();
    const zamanAsimi = setTimeout(() => controller.abort(), 60000); // 60 saniye

    let yanit = '';
    let hata = '';
    try {
      const res = await fetch('/api/sor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soru: gidecek }),
        signal: controller.signal,
      });
      const veri = await res.json();
      if (res.ok && veri.cevap) yanit = veri.cevap;
      else hata = veri.hata ?? AI_HATA;
    } catch {
      hata = AI_HATA;
    } finally {
      clearTimeout(zamanAsimi);
    }

    // Vaka sorusunda AI yanıt veremezse kartın kendi adımları gösterilir (metin değiştirilmeden).
    const kart = vaka ? vakaninKarti(vaka) : undefined;
    if (!yanit && kart) {
      setKartYaniti(true);
      setCevap(kart.metin);
    } else {
      setCevap(yanit || hata);
    }
    setBekliyor(false);
  }

  function vakayiSor(vaka: Vaka) {
    if (bekliyor) return;
    setSoru(vaka.soru);
    setAktifVaka(vaka);
    gonder(vaka.soru, vaka);
  }

  const aktifKart = aktifVaka ? vakaninKarti(aktifVaka) : undefined;

  return (
    <Ekran kaydirma={kaydirma}>
      <Belir>
        <View style={styles.vakaUst}>
          <BolumBasligi>Örnek vakalar</BolumBasligi>
          <Pressable
            onPress={() => setVakalar(rastgeleVakalar(3))}
            disabled={bekliyor}
            style={({ pressed }) => [
              styles.degistir,
              { borderColor: t.primaryBorder, backgroundColor: t.primarySoft, opacity: pressed || bekliyor ? 0.6 : 1 },
            ]}>
            <ThemedText style={[styles.degistirMetin, { color: t.primaryText }]}>🔀  Başka vakalar</ThemedText>
          </Pressable>
        </View>
        <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
          Bir vakaya dokunun; asistan hemen yanıtlasın.
        </ThemedText>
      </Belir>

      {vakalar.map((v, i) => {
        const secili = aktifVaka?.kartId === v.kartId;
        return (
          <Belir key={v.kartId} sira={i + 1}>
            <PanelDugme
              onPress={() => vakayiSor(v)}
              disabled={bekliyor}
              style={[styles.vaka, secili && { borderColor: t.primary, borderWidth: 1.5 }]}>
              <View style={[styles.vakaIkon, { backgroundColor: t.primarySoft, borderColor: t.primaryBorder }]}>
                <ThemedText style={styles.vakaIkonMetin}>{v.ikon}</ThemedText>
              </View>
              <View style={styles.flex}>
                <ThemedText style={styles.vakaBaslik}>{v.baslik}</ThemedText>
                <ThemedText style={[styles.vakaSoru, { color: t.textSecondary }]} numberOfLines={2}>
                  {v.soru}
                </ThemedText>
              </View>
              {secili && bekliyor ? (
                <ActivityIndicator color={t.primary} />
              ) : (
                <ThemedText style={[styles.ok, { color: t.primary }]}>›</ThemedText>
              )}
            </PanelDugme>
          </Belir>
        );
      })}

      <Belir sira={4}>
        <Panel style={styles.panel}>
          <Etiket>Yapay zekâ asistanı</Etiket>
          <ThemedText style={styles.baslik}>Ya da kendi sorunuzu yazın</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            Asistan yalnızca uygulamadaki ilk yardım kartlarına ve sağlık birimi bilgisine dayanarak yanıt verir.
          </ThemedText>

          <TextInput
            value={soru}
            onChangeText={(m) => {
              setSoru(m);
              setAktifVaka(null);
            }}
            onFocus={() => setOdak(true)}
            onBlur={() => setOdak(false)}
            placeholder="Sorunuzu yazın…"
            placeholderTextColor={t.textSecondary}
            multiline
            maxLength={2000}
            // Telefonda: klavyedeki tuş "Gönder" olur ve soruyu gönderir.
            returnKeyType="send"
            submitBehavior="submit"
            onSubmitEditing={() => gonder()}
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
              {
                backgroundColor: t.background,
                borderColor: odak ? t.primary : t.border,
                color: t.text,
                boxShadow: odak ? `0px 0px 0px 3px ${t.primarySoft}` : undefined,
              },
            ]}
          />

          <GradientDugme onPress={() => gonder()} disabled={!gonderilebilir}>
            {bekliyor && <ActivityIndicator color={t.onPrimary} />}
            <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>
              {bekliyor ? 'Yanıt bekleniyor…' : 'Gönder'}
            </ThemedText>
          </GradientDugme>
          {Platform.OS === 'web' && (
            <ThemedText style={[styles.ipucu, { color: t.textSecondary }]}>
              Enter ile gönderin · Shift + Enter ile yeni satır
            </ThemedText>
          )}
        </Panel>
      </Belir>

      {cevap !== '' && (
        <Belir>
          <Panel style={[styles.cevap, { borderLeftColor: t.primary }]}>
            <ThemedText style={[styles.cevapEtiket, { color: t.primaryText }]}>
              {kartYaniti ? '📖  Kart bilgisi (AI şu an yanıt veremedi)' : '💬  Asistanın yanıtı'}
            </ThemedText>
            {aktifVaka && (
              <ThemedText style={[styles.cevapSoru, { color: t.textSecondary }]}>
                {aktifVaka.ikon}  {aktifVaka.soru}
              </ThemedText>
            )}
            <ThemedText style={styles.cevapMetin}>{cevap}</ThemedText>
            {aktifKart && (
              <Link href={{ pathname: '/cards/[id]', params: { id: String(aktifKart.id) } }} asChild>
                <Pressable style={[styles.kartLink, { borderColor: t.primaryBorder, backgroundColor: t.primarySoft }]}>
                  <ThemedText style={[styles.kartLinkMetin, { color: t.primaryText }]}>
                    📖  “{aktifKart.durum}” kartını aç ›
                  </ThemedText>
                </Pressable>
              </Link>
            )}
          </Panel>
        </Belir>
      )}

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  vakaUst: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  degistir: { borderWidth: 1, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12, marginTop: 6 },
  degistirMetin: { fontSize: 13, fontWeight: '700' },
  vaka: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 18 },
  vakaIkon: { width: 48, height: 48, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  vakaIkonMetin: { fontSize: 24, lineHeight: 30 },
  vakaBaslik: { fontSize: 16.5, fontWeight: '700' },
  vakaSoru: { fontSize: 14, lineHeight: 20 },
  ok: { fontSize: 26, lineHeight: 28, fontWeight: '600' },
  panel: { padding: 22, gap: 14 },
  baslik: { fontSize: 22, lineHeight: 28, fontWeight: '800', letterSpacing: -0.4 },
  aciklama: { fontSize: 14.5, lineHeight: 21 },
  girdi: { borderWidth: 1, borderRadius: 14, padding: 14, fontSize: 16, minHeight: 104, textAlignVertical: 'top' },
  dugmeMetin: { fontSize: 16, fontWeight: '700' },
  ipucu: { fontSize: 12.5, textAlign: 'center', marginTop: -4 },
  cevap: { gap: 10, borderLeftWidth: 4 },
  cevapEtiket: { fontSize: 14, fontWeight: '700' },
  cevapSoru: { fontSize: 14, lineHeight: 20, fontStyle: 'italic' },
  cevapMetin: { fontSize: 16, lineHeight: 25 },
  kartLink: { borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, alignSelf: 'flex-start' },
  kartLinkMetin: { fontSize: 14, fontWeight: '700' },
});
