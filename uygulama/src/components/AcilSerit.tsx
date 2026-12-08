// src/components/AcilSerit.tsx
// "Acil Kırmızı" temasının 112 şeridi. Yanlışlıkla acil çağrı yapılmasın diye aramadan önce onay ister.
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { onayIste } from '@/lib/onay';

function ara112() {
  onayIste('112 Acil Çağrı Merkezi aranacak. Yalnızca gerçek bir acil durumda arayın. Devam etmek istiyor musunuz?', () => {
    Linking.openURL('tel:112');
  });
}

export default function AcilSerit() {
  const t = useTheme();
  return (
    <Pressable
      onPress={ara112}
      accessibilityRole="button"
      accessibilityLabel="112 Acil Çağrı Merkezini ara"
      style={({ pressed }) => [
        styles.serit,
        { backgroundColor: t.backgroundElement, borderColor: t.primary, transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}>
      <View style={styles.sol}>
        <ThemedText style={[styles.baslik, { color: t.danger }]}>Acil durumda hemen arayın</ThemedText>
        <ThemedText style={[styles.alt, { color: t.textSecondary }]}>Bilinç kaybı, nefes almama, ciddi kanama</ThemedText>
      </View>
      <View style={[styles.rozet, { backgroundColor: t.primary, backgroundImage: t.gradient }]}>
        <ThemedText style={[styles.rozetMetin, { color: t.onPrimary }]}>112</ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  serit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderRadius: 16,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 12,
  },
  sol: { flex: 1, gap: 2 },
  baslik: { fontSize: 15, fontWeight: '800' },
  alt: { fontSize: 12.5, lineHeight: 17 },
  rozet: { borderRadius: 12, paddingVertical: 8, paddingHorizontal: 16 },
  rozetMetin: { fontSize: 20, lineHeight: 24, fontWeight: '900', letterSpacing: 0.5 },
});
