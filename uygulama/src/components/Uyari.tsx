// src/components/Uyari.tsx
// Kılavuz kuralı: sağlık uyarısı her ekranın en altında görünür.
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export default function Uyari() {
  const t = useTheme();
  return (
    <View style={[styles.kutu, { backgroundColor: t.dangerSoft }]}>
      <ThemedText style={[styles.metin, { color: t.danger }]}>
        {"Bu uygulama tanı veya tedavi önermez. Acil durumda hemen 112'yi arayın."}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  kutu: { borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, marginTop: 16 },
  metin: { fontSize: 13, lineHeight: 18, textAlign: 'center', fontWeight: '600' },
});
