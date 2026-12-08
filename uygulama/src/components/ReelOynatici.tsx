// src/components/ReelOynatici.tsx
// Telefon (APK): gömülü oynatıcı için ek paket (react-native-webview) gerekir; kurmadık.
// Bu yüzden kapak görseli gösterilir, dokununca video YouTube uygulamasında açılır.
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';

type Props = { videoId: string; baslik: string; oynat: boolean; sessiz: boolean };

export default function ReelOynatici({ videoId, baslik }: Props) {
  return (
    <View style={styles.kutu}>
      <Image source={{ uri: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <Pressable
        onPress={() => Linking.openURL(`https://www.youtube.com/shorts/${videoId}`)}
        accessibilityRole="link"
        accessibilityLabel={`${baslik} videosunu YouTube'da izle`}
        style={styles.dugme}>
        <ThemedText style={styles.dugmeMetin}>▶  YouTube&apos;da izle</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  kutu: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  dugme: { backgroundColor: '#DC2626', borderRadius: 999, paddingVertical: 12, paddingHorizontal: 22, zIndex: 3 },
  dugmeMetin: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
