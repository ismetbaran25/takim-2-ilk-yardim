// src/app/sor.tsx
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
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
    <ScrollView
      style={{ backgroundColor: t.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled">
      <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
        Asistan yalnızca uygulamadaki ilk yardım kartlarına ve sağlık birimi bilgisine dayanarak yanıt verir.
      </ThemedText>

      <TextInput
        value={soru}
        onChangeText={setSoru}
        placeholder="Sorunuzu yazın…"
        placeholderTextColor={t.textSecondary}
        multiline
        maxLength={2000}
        style={[styles.girdi, { backgroundColor: t.backgroundElement, borderColor: t.border, color: t.text }]}
      />

      <View style={styles.ornekler}>
        {ORNEK_SORULAR.map((o) => (
          <Pressable
            key={o}
            onPress={() => setSoru(o)}
            style={({ pressed }) => [styles.ornek, { backgroundColor: t.primarySoft, opacity: pressed ? 0.8 : 1 }]}>
            <ThemedText style={[styles.ornekMetin, { color: t.primary }]}>{o}</ThemedText>
          </Pressable>
        ))}
      </View>

      <Pressable
        onPress={gonder}
        disabled={!gonderilebilir}
        style={({ pressed }) => [
          styles.dugme,
          { backgroundColor: t.primary, opacity: !gonderilebilir ? 0.5 : pressed ? 0.85 : 1 },
        ]}>
        {bekliyor && <ActivityIndicator color={t.onPrimary} />}
        <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>
          {bekliyor ? 'Yanıt bekleniyor…' : 'Gönder'}
        </ThemedText>
      </Pressable>

      {cevap !== '' && (
        <View style={[styles.cevapKutu, { backgroundColor: t.backgroundElement, borderColor: t.border }]}>
          <ThemedText style={[styles.cevapEtiket, { color: t.primary }]}>💬 Asistanın yanıtı</ThemedText>
          <ThemedText style={styles.cevapMetin}>{cevap}</ThemedText>
        </View>
      )}

      <Uyari />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  aciklama: { fontSize: 14, lineHeight: 20 },
  girdi: { borderWidth: 1, borderRadius: 14, padding: 14, fontSize: 16, minHeight: 96, textAlignVertical: 'top' },
  ornekler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ornek: { borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12 },
  ornekMetin: { fontSize: 13, fontWeight: '600' },
  dugme: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 14,
  },
  dugmeMetin: { fontSize: 16, fontWeight: '700' },
  cevapKutu: { borderWidth: 1, borderRadius: 14, padding: 16, gap: 8 },
  cevapEtiket: { fontSize: 14, fontWeight: '700' },
  cevapMetin: { fontSize: 16, lineHeight: 25 },
});
