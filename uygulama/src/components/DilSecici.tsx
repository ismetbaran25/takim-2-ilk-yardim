// src/components/DilSecici.tsx
// Dil seçimi: Türkçe, English, Deutsch, Русский. Seçim anında bütün uygulamaya uygulanır ve cihazda hatırlanır.
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { DILLER } from '@/i18n/diller';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';

export default function DilSecici({ secilince }: { secilince?: () => void }) {
  const t = useTheme();
  const c = useCeviri();
  const { dil, dilSec } = useAyarlar();

  return (
    <View style={styles.kap}>
      <View style={styles.diller}>
        {DILLER.map((d) => {
          const secili = dil === d.id;
          return (
            <Pressable
              key={d.id}
              onPress={() => {
                dilSec(d.id);
                secilince?.();
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: secili }}
              accessibilityLabel={d.ad}
              style={({ pressed }) => [
                styles.secenek,
                {
                  backgroundColor: secili ? t.primary : t.backgroundElement,
                  borderColor: secili ? t.primary : t.border,
                  boxShadow: t.panelShadow,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}>
              <ThemedText style={styles.bayrak}>{d.bayrak}</ThemedText>
              <ThemedText style={[styles.ad, { color: secili ? t.onPrimary : t.text }]}>{d.ad}</ThemedText>
              {secili && <ThemedText style={[styles.tik, { color: t.onPrimary }]}>✓</ThemedText>}
            </Pressable>
          );
        })}
      </View>
      {dil !== 'tr' && (
        <ThemedText style={[styles.not, { color: t.textSecondary }]}>
          {c('İlk yardım kartları bu dilde otomatik çeviriyle gösterilir; Türkçe asıl geçerlidir. Ağrı önerileri ve duyurular şimdilik Türkçe görünür.')}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  kap: { gap: 8 },
  diller: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  secenek: {
    flexGrow: 1,
    flexBasis: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  bayrak: { fontSize: 22, lineHeight: 28 },
  ad: { flex: 1, fontSize: 15.5, fontWeight: '800' },
  tik: { fontSize: 16, fontWeight: '900' },
  not: { fontSize: 12.5, lineHeight: 18 },
});
