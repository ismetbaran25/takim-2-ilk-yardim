// src/components/AramaRehberi.tsx
// Ana sayfada 112 şeridinin hemen altında: "112'yi ararken ne söylenir?" Başlığa dokununca maddeler açılır.
// Maddeler src/data/aramaRehberi.ts'te (112 onay penceresi de aynı listeyi kullanır).
// Bu bileşen arama yapmaz, yalnızca bilgi gösterir; arama 112 şeridinden ve onayla yapılır.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ARAMA_MADDELERI } from '@/data/aramaRehberi';
import { useTheme } from '@/hooks/use-theme';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';

export default function AramaRehberi() {
  const t = useTheme();
  const c = useCeviri();
  const { dil } = useAyarlar();
  const [acik, setAcik] = useState(false);

  return (
    <View style={[styles.kutu, { backgroundColor: t.backgroundElement, borderColor: t.primaryBorder }]}>
      <Pressable
        onPress={() => setAcik((a) => !a)}
        accessibilityRole="button"
        accessibilityState={{ expanded: acik }}
        accessibilityLabel={c("112'yi ararken ne söylenir?")}
        style={({ pressed }) => [styles.baslikSatir, { opacity: pressed ? 0.7 : 1 }]}>
        <ThemedText style={[styles.baslik, { color: t.danger }]}>{c("📞  112'yi ararken ne söylenir?")}</ThemedText>
        <ThemedText sabitBoyut style={[styles.ok, { color: t.danger }]}>
          {acik ? '▴' : '▾'}
        </ThemedText>
      </Pressable>

      {acik && (
        <View style={styles.liste}>
          {ARAMA_MADDELERI.map((m, i) => (
            <View key={m} style={styles.madde}>
              <View style={[styles.no, { backgroundColor: t.primary, backgroundImage: t.gradient }]}>
                <ThemedText sabitBoyut style={[styles.noMetin, { color: t.onPrimary }]}>
                  {i + 1}
                </ThemedText>
              </View>
              <ThemedText style={styles.maddeMetin}>{c(m)}</ThemedText>
            </View>
          ))}
          {dil !== 'tr' && (
            <ThemedText style={[styles.not, { color: t.textSecondary }]}>
              {c('Otomatik çeviri, kontrol edilmedi; Türkçe asıl geçerlidir.')}
            </ThemedText>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  kutu: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12 },
  baslikSatir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  baslik: { flex: 1, fontSize: 15, fontWeight: '800' },
  ok: { fontSize: 16, fontWeight: '800' },
  liste: { gap: 10, marginTop: 12 },
  madde: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  no: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  noMetin: { fontSize: 13, lineHeight: 16, fontWeight: '800' },
  maddeMetin: { flex: 1, fontSize: 15, lineHeight: 22 },
  not: { fontSize: 12, lineHeight: 16 },
});
