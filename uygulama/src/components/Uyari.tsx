// src/components/Uyari.tsx
// Kılavuz kuralı: sağlık uyarısı her ekranın en altında görünür.
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { useCeviri } from '@/lib/ayarlar';

export default function Uyari() {
  const t = useTheme();
  const c = useCeviri();
  return (
    <View style={[styles.kutu, { backgroundColor: t.dangerSoft, borderColor: t.dangerSoft }]}>
      <ThemedText style={[styles.metin, { color: t.danger }]}>
        {c("⚠️ Bu uygulama tanı veya tedavi önermez. Acil durumda hemen 112'yi arayın.")}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  kutu: { borderRadius: 16, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 16, marginTop: 10 },
  metin: { fontSize: 13, lineHeight: 19, textAlign: 'center', fontWeight: '600' },
});
