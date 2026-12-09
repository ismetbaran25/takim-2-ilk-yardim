// src/components/KameraCek.tsx
// Telefon (APK): kamera için ek paket (expo-image-picker / expo-camera) ve yeni APK derlemesi gerekir; kurmadık.
// Şimdilik çanta kontrolü web sürümünde (telefonun tarayıcısında) çalışır.
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { useCeviri } from '@/lib/ayarlar';

type Props = { onCek: (jpegDataUrl: string) => void };

export default function KameraCek(_: Props) {
  const t = useTheme();
  const c = useCeviri();
  return (
    <View style={[styles.kutu, { borderColor: t.primaryBorder, backgroundColor: t.primarySoft }]}>
      <ThemedText style={styles.ikon}>📷</ThemedText>
      <ThemedText style={[styles.metin, { color: t.primaryText }]}>
        {c('Kamera şimdilik yalnızca web sürümünde çalışıyor. Telefonunuzun tarayıcısından takim-2-ilk-yardim.expo.app adresini açarak kullanabilirsiniz.')}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  kutu: { borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 18, padding: 18, alignItems: 'center', gap: 6 },
  ikon: { fontSize: 32, lineHeight: 40 },
  metin: { fontSize: 14, lineHeight: 20, textAlign: 'center', fontWeight: '600' },
});
