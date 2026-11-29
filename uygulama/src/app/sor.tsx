// src/app/sor.tsx
import { useState } from 'react';
import { TextInput, Pressable, useColorScheme } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function Sor() {
  const karanlik = useColorScheme() === 'dark';
  const [soru, setSoru] = useState('');
  const [cevap, setCevap] = useState('');
  const [bekliyor, setBekliyor] = useState(false);

  async function gonder() {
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
    } catch (e) {
      setCevap('AI şu an yanıt veremiyor');
    } finally {
      clearTimeout(zamanAsimi);
      setBekliyor(false);
    }
  }

  return (
    <ThemedView style={{ flex: 1, padding: 24, gap: 12 }}>
      <TextInput
        value={soru}
        onChangeText={setSoru}
        placeholder="Sorunuzu yazın"
        placeholderTextColor="#888"
        style={{
          borderWidth: 1,
          borderColor: '#888',
          borderRadius: 8,
          padding: 12,
          color: karanlik ? '#fff' : '#000',
        }}
      />
      <Pressable onPress={gonder} disabled={bekliyor}>
        <ThemedText type="subtitle">{bekliyor ? 'Yanıt bekleniyor…' : 'Gönder'}</ThemedText>
      </Pressable>
      <ThemedText>{cevap}</ThemedText>

      <ThemedText>
        Bu uygulama teşhis koymaz, ilaç önermez. Acil durumda 112'yi arayın.
      </ThemedText>
    </ThemedView>
  );
}