// src/components/BirimDurumu.tsx
// Sağlık biriminin şu an açık mı kapalı mı olduğunu gösteren küçük rozet (cihaz saatine göre).
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { useBirimAcik } from '@/lib/birim';
import { useCeviri } from '@/lib/ayarlar';

export default function BirimDurumu() {
  const t = useTheme();
  const c = useCeviri();
  const acik = useBirimAcik();
  if (acik === null) return null;

  const renk = acik ? t.success : t.danger;
  const zemin = acik ? t.successSoft : t.dangerSoft;
  return (
    <View style={[styles.rozet, { backgroundColor: zemin }]}>
      <View style={[styles.nokta, { backgroundColor: renk }]} />
      <ThemedText style={[styles.metin, { color: renk }]}>{acik ? c('Şu an açık') : c('Şu an kapalı')}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  rozet: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  nokta: { width: 7, height: 7, borderRadius: 4 },
  metin: { fontSize: 12.5, fontWeight: '700' },
});
