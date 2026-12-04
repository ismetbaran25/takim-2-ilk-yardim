// src/app/sor.tsx
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Belir, Ekran, Etiket, GradientDugme, Panel } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { useTheme } from '@/hooks/use-theme';

// Örnek sorulara dokununca kutuya yazılır; gönderme yine kullanıcının elindedir.
const ORNEK_SORULAR = [
  'Burun kanamasında ne yapılır?',
  'Sağlık birimi kaçta açık?',
  'Arı soktu, ne yapmalıyım?',
];

export default function Sor() {
  const t = useTheme();
  const [soru, setSoru] = useState('');
  const [cevap, setCevap] = useState('');
  const [bekliyor, setBekliyor] = useState(false);
  const [odak, setOdak] = useState(false);
  const gonderilebilir = soru.trim() !== '' && !bekliyor;

  async function gonder() {
    if (!gonderilebilir) return;
    setBekliyor(true);
    setCevap('');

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
      setCevap(veri.cevap ?? veri.hata);
    } catch {
      setCevap('AI şu an yanıt veremiyor');
    } finally {
      clearTimeout(zamanAsimi);
      setBekliyor(false);
    }
  }

  return (
    <Ekran>
      <Belir>
        <Panel style={styles.panel}>
          <Etiket>Yapay zekâ asistanı</Etiket>
          <ThemedText style={styles.baslik}>Ne öğrenmek istersiniz?</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            Asistan yalnızca uygulamadaki ilk yardım kartlarına ve sağlık birimi bilgisine dayanarak yanıt verir.
          </ThemedText>

          <TextInput
            value={soru}
            onChangeText={setSoru}
            onFocus={() => setOdak(true)}
            onBlur={() => setOdak(false)}
            placeholder="Sorunuzu yazın…"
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
              {
                backgroundColor: t.background,
                borderColor: odak ? t.primary : t.border,
                color: t.text,
                boxShadow: odak ? `0px 0px 0px 3px ${t.primarySoft}` : undefined,
              },
            ]}
          />

          <View style={styles.ornekler}>
            {ORNEK_SORULAR.map((o) => (
              <Pressable
                key={o}
                onPress={() => setSoru(o)}
                style={({ pressed }) => [
                  styles.ornek,
                  { backgroundColor: t.primarySoft, borderColor: t.primaryBorder, opacity: pressed ? 0.75 : 1 },
                ]}>
                <ThemedText style={[styles.ornekMetin, { color: t.primaryText }]}>{o}</ThemedText>
              </Pressable>
            ))}
          </View>

          <GradientDugme onPress={gonder} disabled={!gonderilebilir}>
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
            <ThemedText style={[styles.cevapEtiket, { color: t.primaryText }]}>💬  Asistanın yanıtı</ThemedText>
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
  ornekler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ornek: { borderRadius: 999, borderWidth: 1, paddingVertical: 6, paddingHorizontal: 12 },
  ornekMetin: { fontSize: 13, fontWeight: '600' },
  dugmeMetin: { fontSize: 16, fontWeight: '700' },
  ipucu: { fontSize: 12.5, textAlign: 'center', marginTop: -4 },
  cevap: { gap: 8, borderLeftWidth: 4 },
  cevapEtiket: { fontSize: 14, fontWeight: '700' },
  cevapMetin: { fontSize: 16, lineHeight: 25 },
});
